"""Renders the poster, social and touch-icon images from the running site (localhost:4173)."""
import asyncio, io, pathlib
from PIL import Image
from playwright.async_api import async_playwright
IMG = pathlib.Path(__file__).resolve().parents[1] / "site/assets/img"
HIDE = ".hero-copy,.top,.poster,.held-label{visibility:hidden!important}"
SOCIAL = ".top nav,.top .btn,.actions,.lead{display:none!important}.hero h1{font-size:74px!important;max-width:none!important}.hero{min-height:630px!important;padding-top:112px!important}.hero-stage{height:350px!important;bottom:0!important}.top{padding-top:32px!important}.logo{font-size:32px!important}.held-label{font-size:18px!important}"
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome", args=["--use-angle=metal", "--ignore-gpu-blocklist"])
        async def snap(w, h, css, name, scale=1, **kw):
            p = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=scale)
            await p.goto("http://localhost:4173/?record"); await p.wait_for_function("window.line")
            await p.add_style_tag(content=css); await p.wait_for_timeout(900)
            await p.evaluate("dispatchEvent(new Event('resize'));line.frame(.01)"); await p.wait_for_timeout(200)
            im = Image.open(io.BytesIO(await p.screenshot())).convert("RGB")
            im.save(IMG / name, quality=80); await p.close()
        await snap(1600, 1000, HIDE, "poster.webp")
        await snap(390, 844, HIDE, "poster-phone.webp", 2)
        await snap(1200, 630, SOCIAL, "social.jpg", 1)
        p = await b.new_page(viewport={"width": 180, "height": 180})
        svg = (IMG / "favicon.svg").read_text().replace("#066caa", "#fff")
        await p.set_content(f"<body style='margin:0;background:#066caa;display:grid;place-items:center;height:180px'><div style='width:124px'>{svg}</div>")
        await p.screenshot(path=IMG / "apple-touch-icon.png"); await b.close()
asyncio.run(main())
