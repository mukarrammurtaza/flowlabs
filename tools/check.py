"""Browser checks on localhost:4173: frame rate, load weight, keyboard order, no-JS and no-WebGL fallbacks."""
import asyncio, sys, pathlib
from playwright.async_api import async_playwright
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); U = "http://localhost:4173/"
async def main():
    async with async_playwright() as pw:
        gl = ["--use-angle=metal", "--ignore-gpu-blocklist"]
        b = await pw.chromium.launch(channel="chrome", args=gl)
        for w, h, d in ((1440, 900, 2), (390, 844, 3)):
            c = await b.new_context(viewport={"width": w, "height": h}, device_scale_factor=d); p = await c.new_page()
            size = {"n": 0}
            p.on("response", lambda r: size.__setitem__("n", size["n"] + int(r.headers.get("content-length", 0))))
            await p.goto(U); await p.wait_for_selector(".is-ready"); await p.wait_for_timeout(600)
            weight = size["n"]
            fps = await p.evaluate("""async()=>{document.documentElement.style.scrollBehavior='auto';const res={};
              const run=(from,to)=>new Promise(d=>{let n=0,t0=performance.now(),l=t0,worst=0;const f=t=>{n++;worst=Math.max(worst,t-l);l=t;const k=(t-t0)/3000;scrollTo(0,from+(to-from)*Math.min(1,k));k<1?requestAnimationFrame(f):d(Math.round(n/3)+' fps, worst frame '+Math.round(worst)+' ms')};requestAnimationFrame(f)});
              const w=document.querySelector('.count').getBoundingClientRect().bottom+scrollY-innerHeight;
              res.hero=await run(0,0);res.scroll=await run(0,w);return res}""")
            cls = await p.evaluate("new Promise(r=>{let s=0;new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)s+=e.value})).observe({type:'layout-shift',buffered:true});setTimeout(()=>r(s),300)})")
            print(w, fps, f"loaded {weight//1024} KB before gzip, layout shift {cls:.3f}"); await c.close()
        p = await b.new_page(viewport={"width": 1440, "height": 900}); await p.goto(U); await p.wait_for_selector(".is-ready")
        seq = []
        for _ in range(20):
            await p.keyboard.press("Tab"); seq.append(await p.evaluate("(document.activeElement.textContent||'').trim().slice(0,28)"))
        print("tab order:", seq)
        # with an email set, buttons become mailto links
        c = await b.new_context(); p = await c.new_page()
        await p.route("**/config.js", lambda r: r.fulfill(content_type="text/javascript", body="export const EMAIL='test@example.com';"))
        await p.goto(U); await p.wait_for_selector(".is-ready")
        print("email set:", await p.evaluate("[...document.querySelectorAll('.actions a')].map(a=>a.textContent+' > '+a.href.slice(0,40)+(a.hidden?' (hidden)':''))"))
        await p.screenshot(path=out / "email.png")
        c = await b.new_context(java_script_enabled=False, viewport={"width": 1440, "height": 900}); p = await c.new_page()
        await p.goto(U); await p.screenshot(path=out / "nojs.png", full_page=True); await b.close()
        b = await pw.chromium.launch(channel="chrome", args=["--disable-gpu", "--disable-webgl", "--disable-webgl2", "--disable-3d-apis"])
        p = await b.new_page(viewport={"width": 390, "height": 844}); await p.goto(U); await p.wait_for_timeout(1500)
        print("no WebGL class:", await p.evaluate("document.documentElement.className")); await p.screenshot(path=out / "nogl.png", full_page=True); await b.close()
asyncio.run(main())
