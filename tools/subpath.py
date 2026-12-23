"""Checks the site under /flowlabs/, the way GitHub Pages serves it. Exits with an error if anything breaks.

usage: subpath.py OUT   (screenshots go to OUT; no server needed)
"""
import asyncio, functools, http.server, pathlib, re, sys, threading
from playwright.async_api import async_playwright

SITE, BASE = pathlib.Path(__file__).resolve().parents[1] / "site", "/flowlabs/"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)

class Pages(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith(BASE): return self.send_error(404)
        self.path = self.path[len(BASE) - 1:]
        super().do_GET()
    def log_message(self, *a): pass

async def look(b, w, h, tag, origin):
    p = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1 if w > 900 else 2); bad, seen = [], []
    p.on("console", lambda m: bad.append(m.text) if m.type in ("error", "warning") else None)
    p.on("pageerror", lambda e: bad.append(str(e)))
    p.on("response", lambda r: (seen.append(r.url), bad.append(f"{r.status} {r.url}") if r.status >= 400 else None))
    await p.goto(origin + BASE); await p.wait_for_selector("canvas"); await p.wait_for_timeout(2500)
    await p.screenshot(path=OUT / f"{tag}-top.png")
    steps = await p.evaluate("Math.ceil(document.documentElement.scrollHeight / innerHeight)")
    await p.evaluate("document.documentElement.style.scrollBehavior = 'auto'")
    for i in range(steps + 1):
        await p.evaluate("i => scrollTo(0, i * innerHeight)", i); await p.wait_for_timeout(350)
    for sel in ("[data-form=helix]", "#how", "#work", "#contact"):
        await p.evaluate("s => document.querySelector(s).scrollIntoView({block: s[0] == '#' ? 'start' : 'center'})", sel); await p.wait_for_timeout(1800)
        await p.screenshot(path=OUT / f"{tag}-{re.sub('[^a-z]', '', sel.replace('data-form=', ''))}.png")
    info = await p.evaluate("""() => ({broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src), images: document.images.length,
      fonts: [...document.fonts].filter(f => f.status === 'loaded').length, scene: !document.documentElement.classList.contains('no-3d') && document.querySelector('canvas').width > 0,
      overflow: document.documentElement.scrollWidth - innerWidth})""")
    outside = [u for u in seen if u.startswith("http") and not u.startswith(origin + BASE)]
    print(tag, info, "files", len(set(seen)), "outside the path", outside, "problems", bad)
    return not (bad or outside or info["broken"]) and info["scene"] and info["fonts"] == 2 and info["overflow"] <= 0

async def main():
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Pages, directory=SITE))
    threading.Thread(target=s.serve_forever, daemon=True).start(); origin = f"http://127.0.0.1:{s.server_port}"
    html = (SITE / "index.html").read_text(); social = re.search(r'og:image" content="https://[^/]+/flowlabs/([^"]+)', html)
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome", args=["--use-angle=metal", "--ignore-gpu-blocklist"])
        ok = await asyncio.gather(look(b, 1440, 900, "desktop", origin), look(b, 390, 844, "phone", origin)); await b.close()
    ok.append(bool(social) and (SITE / social[1]).is_file()); print("social image found", ok[-1])
    sys.exit(0 if all(ok) else "FAILED")
asyncio.run(main())
