"""Records the promo videos from the running site (localhost:4173), one exact frame at a time.

usage: record.py wide|tall [--draft] [--frames DIR]
Every frame is a function of its number, so several browsers can record different parts at once.
"""
import asyncio, pathlib, subprocess, sys, tempfile
import imageio_ffmpeg
from PIL import Image
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
KIND, DRAFT = sys.argv[1], "--draft" in sys.argv
FPS, WORKERS = (10 if DRAFT else 60), 5
# viewport, pixel scale, scene clock at the start (set so the fault is fixed on cue),
# stops (selector, where its centre sits, seconds to travel there, seconds to hold), captions (from, to, words)
CUTS = {
    "wide": ((1440, 810), 4 / 3, 6.86, [
        (None, .5, 0, 4.2), ("[data-form=helix]", .5, 1.9, 1.4), ("[data-form=lanes]", .5, 1.8, 1.3),
        ("[data-form=wall]", .5, 1.8, 1.4), ("[data-form=bridge]", .5, 1.8, 1.2), ("[data-form=fault]", .5, 1.8, 2.4),
        (".count", .5, 2.0, 3.0), ("#how > h2", .2, 1.6, 2.9), (".flowsense .main", .47, 1.6, 2.9), (".leads", .47, 1.6, 2.6),
        (".contact", .5, 2.0, 3.6)], [
        (.7, 4.0, "Messy work goes in. Checked work comes out."),
        (5.9, 7.6, "Enquiries answered, calls booked."), (9.1, 10.7, "Paperwork read and checked."),
        (12.2, 13.9, "The whole office in one place."), (15.4, 16.9, "Nothing typed twice."),
        (18.4, 21.0, "And the AI that isn’t working, fixed."),
        (23.1, 25.9, "Tested on 41 made-up enquiries."),
        (32.2, 34.8, "95% paperless for a 3,000-employee company in Qatar."),
        (36.7, 39.0, "The agent said “email sent”. The checker caught it."),
        (41.4, 44.3, "flowLabs. Tell us which job goes first.")]),
    "tall": ((432, 768), 2.5, 4.76, [
        (None, .5, 0, 4.0), ("[data-form=helix]", .46, 1.9, 1.6), ("[data-form=lanes]", .46, 1.8, 1.6),
        ("[data-form=fault]", .46, 1.9, 2.5), (".count-stage", .42, 1.8, 2.8), ("#how > h2", .16, 1.8, 2.6),
        (".flowsense .project-copy", .42, 1.7, 2.6), (".contact", .5, 2.0, 3.5)], [
        (5.9, 7.6, "Enquiries answered, calls booked."), (9.2, 11.0, "Paperwork read and checked."),
        (12.8, 15.2, "And the AI that isn’t working, fixed.")]),
}
VIEW, SCALE, CLOCK, STOPS, CAPTIONS = CUTS[KIND]
LENGTH = sum(a + b for _, _, a, b in STOPS)

SETUP = """async ([stops, tall]) => {
  document.documentElement.style.scrollBehavior = 'auto';
  document.querySelectorAll('img[loading]').forEach(i => { i.loading = 'eager'; });
  await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
  await document.fonts.ready;
  const s = document.createElement('style');
  s.textContent = `html{scrollbar-width:none}::-webkit-scrollbar{display:none}
    .cap{position:fixed;z-index:50;left:${tall ? 20 : 63}px;bottom:${tall ? 28 : 44}px;max-width:${tall ? 392 : 1000}px;padding:${tall ? '12px 18px' : '15px 24px'};border-radius:12px;
      background:#06263b;color:#fff;font:600 ${tall ? 21 : 27}px/1.25 "Zalando Sans",sans-serif;opacity:0}
    .veil{position:fixed;inset:0;z-index:60;background:#06263b;pointer-events:none}`;
  document.head.append(s);
  const cap = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'cap' }));
  const veil = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'veil' }));
  const max = document.documentElement.scrollHeight - innerHeight;
  const ys = stops.map(([sel, at]) => {
    if (!sel) return 0;
    const r = document.querySelector(sel).getBoundingClientRect();
    return Math.max(0, Math.min(max, r.top + scrollY + r.height / 2 - innerHeight * at));
  });
  const io = k => k * k * (3 - 2 * k), c01 = v => Math.max(0, Math.min(1, v));
  window.shoot = (t, dt, length, captions, show) => {
    let y = ys[0], at = 0;
    stops.forEach(([, , go, hold], i) => { if (i && t > at) y = ys[i - 1] + (ys[i] - ys[i - 1]) * io(c01((t - at) / go)); at += go + hold; });
    scrollTo(0, y); line.frame(dt, show);
    if (!show) return;
    const now = captions.find(([a, b]) => t >= a && t <= b);
    if (now) {
      const k = Math.min(c01((t - now[0]) / .45), c01((now[1] - t) / .3)), e = 1 - (1 - k) ** 3;
      cap.textContent = now[2]; cap.style.opacity = e; cap.style.transform = `translateY(${(1 - e) * 14}px)`;
    } else cap.style.opacity = 0;
    veil.style.opacity = Math.max(1 - c01(t / .6), 1 - c01((length - t) / .7));
  };
}"""

async def part(pw, n, frames, out):
    b = await pw.chromium.launch(channel="chrome", args=["--use-angle=metal", "--ignore-gpu-blocklist"])
    p = await b.new_page(viewport={"width": VIEW[0], "height": VIEW[1]}, device_scale_factor=SCALE)
    await p.goto("http://localhost:4173/?record"); await p.wait_for_function("window.line")
    await p.wait_for_timeout(900)
    await p.evaluate(SETUP, [STOPS, KIND == "tall"])
    # Every worker plays the motion from the start in 1/60 s steps, only drawing its own frames, so the parts join exactly.
    PLAY = """([a, b, l, c]) => { for (let i = a; i <= b; i++) shoot(i / 60, 1 / 60, l, c, i === b); }"""
    await p.evaluate("z => line.seek(z)", CLOCK)
    done, step = -1, 60 // FPS
    # The first pictures after a long jump aren't settled, so take two early ones and throw them away.
    for f in [*range(max(0, frames[0] - 2), frames[0]), *frames]:
        await p.evaluate(PLAY, [done + 1, f * step, LENGTH, CAPTIONS]); done = f * step
        shot = await p.screenshot(type="jpeg", quality=95, scale="device")
        if f in frames: (out / f"{f:05}.jpg").write_bytes(shot)
    await b.close()

async def main():
    out = pathlib.Path(sys.argv[sys.argv.index("--frames") + 1] if "--frames" in sys.argv else tempfile.mkdtemp()) / KIND
    out.mkdir(parents=True, exist_ok=True)
    total = round(LENGTH * FPS); size = -(-total // WORKERS)
    async with async_playwright() as pw:
        await asyncio.gather(*(part(pw, n, range(n * size, min(total, (n + 1) * size)), out) for n in range(WORKERS)))
    want, got = tuple(round(v * SCALE) for v in VIEW), Image.open(out / "00000.jpg").size
    assert got == want, f"frames are {got}, expected {want}"
    name = {"wide": "flowlabs-promo-1080p.mp4", "tall": "flowlabs-promo-vertical.mp4"}[KIND]
    dest = (out / "draft.mp4") if DRAFT else ROOT / "video" / name
    subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", str(out / "%05d.jpg"),
                    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709",
                    "-color_trc", "bt709", "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-movflags", "+faststart", str(dest)], check=True)
    print(dest, f"{LENGTH:.1f}s", f"{dest.stat().st_size / 1e6:.1f} MB")
asyncio.run(main())
