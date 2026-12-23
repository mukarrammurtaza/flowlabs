"""Screenshots of the running site. usage: shots.py OUT WIDTHxHEIGHT[,..] [stop,stop..] [--reduced]"""
import sys, asyncio, pathlib
from playwright.async_api import async_playwright
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
sizes = [tuple(map(int, s.split("x"))) for s in sys.argv[2].split(",")]
want = sys.argv[3].split(",") if len(sys.argv) > 3 and not sys.argv[3].startswith("--") else None
reduced = "--reduced" in sys.argv
STOPS = {"hero": ".hero", "s1": "[data-form=helix]", "s2": "[data-form=lanes]", "s3": "[data-form=wall]", "s4": "[data-form=bridge]",
         "s5": "[data-form=fault]", "count": ".count", "flowsense": ".flowsense", "leads": ".leads", "invoices": ".invoices",
         "how": ".how", "background": ".background", "contact": ".contact"}
async def one(b, w, h):
    c = await b.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce" if reduced else "no-preference",
                            has_touch=w < 700, is_mobile=w < 700, device_scale_factor=2 if w < 700 else 1)
    p = await c.new_page(); logs = []
    p.on("console", lambda m: logs.append(f"{m.type}: {m.text}")); p.on("pageerror", lambda e: logs.append(f"PAGEERROR {e}"))
    p.on("requestfailed", lambda r: logs.append(f"FAILED {r.url}"))
    p.on("response", lambda r: logs.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    await p.goto("http://localhost:4173/?record"); 
    try: await p.wait_for_function("window.line", timeout=20000)
    except Exception: logs.append("no 3D")
    await p.wait_for_timeout(900)
    for n, sel in STOPS.items():
        if want and n not in want: continue
        await p.evaluate("""s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),y=r.top+scrollY;
          document.documentElement.style.scrollBehavior='auto';scrollTo(0, s=='.hero'?0: r.height>innerHeight*1.2? y : y+r.height/2-innerHeight/2);
          if(window.line){line.frame(.01);for(let i=0;i<3;i++)line.frame(1)}}""", sel)
        await p.wait_for_timeout(250)
        await p.screenshot(path=out / f"{w}-{n}.png")
    ov = await p.evaluate("document.documentElement.scrollWidth-innerWidth")
    print(w, h, "overflow-x", ov, logs or "console clean"); await c.close()
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome", args=["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"])
        await asyncio.gather(*(one(b, *s) for s in sizes)); await b.close()
asyncio.run(main())
