"""Checks every page for search engines and layout, under /flowlabs/. Exits with an error if anything breaks.

usage: pages.py OUT [https://mukarrammurtaza.github.io]   (without an address it serves site/ itself)
"""
import asyncio, functools, http.server, json, pathlib, re, sys, threading
from playwright.async_api import async_playwright

SITE, BASE, HOME = pathlib.Path(__file__).resolve().parents[1] / "site", "/flowlabs/", "https://mukarrammurtaza.github.io/flowlabs/"
OUT = pathlib.Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
SLUGS = sorted(str(f.parent.relative_to(SITE)).strip(".") for f in SITE.rglob("index.html"))

class Pages(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if not self.path.startswith(BASE): return self.send_error(404)
        self.path = self.path[len(BASE) - 1:]
        super().do_GET()
    def log_message(self, *a): pass

FACTS = """() => ({title: document.title, desc: document.querySelector('meta[name=description]')?.content || '',
  canonical: document.querySelector('link[rel=canonical]')?.href, ogurl: document.querySelector('meta[property="og:url"]')?.content,
  noindex: !!document.querySelector('meta[name=robots][content*=noindex]'), h1: document.querySelectorAll('h1').length,
  ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map(s => s.textContent),
  noalt: [...document.images].filter(i => !i.hasAttribute('alt')).length, broken: [...document.images].filter(i => !i.naturalWidth).map(i => i.src),
  stretched: [...document.images].filter(i => !i.closest('.poster') && Math.abs(i.clientWidth / i.clientHeight - i.naturalWidth / i.naturalHeight) > .03).map(i => i.currentSrc),
  links: [...document.querySelectorAll('a[href]')].map(a => a.href), ids: [...document.querySelectorAll('[id]')].map(e => e.id),
  overflow: document.documentElement.scrollWidth - innerWidth, words: document.querySelector('main').innerText.split(/\\s+/).length})"""

async def look(b, slug, w, h, tag, origin):
    p = await b.new_page(viewport={"width": w, "height": h}, device_scale_factor=1 if w > 900 else 2); bad = []
    p.on("console", lambda m: bad.append(m.text) if m.type in ("error", "warning") else None)
    p.on("pageerror", lambda e: bad.append(str(e)))
    p.on("response", lambda r: bad.append(f"{r.status} {r.url}") if r.status >= 400 else None)
    await p.goto(origin + BASE + (slug and slug + "/")); await p.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
    await p.evaluate("Promise.all([...document.images].map(i => i.decode().catch(() => {})))"); f = await p.evaluate(FACTS)
    if slug: await p.screenshot(path=OUT / f"{slug}-{tag}.png", full_page=True)
    await p.close(); return slug, tag, f, bad

async def main():
    origin = sys.argv[2].rstrip("/") if len(sys.argv) > 2 else None
    if not origin:
        s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Pages, directory=SITE))
        threading.Thread(target=s.serve_forever, daemon=True).start(); origin = f"http://127.0.0.1:{s.server_port}"
    async with async_playwright() as pw:
        b = await pw.chromium.launch(channel="chrome", args=["--use-angle=metal", "--ignore-gpu-blocklist"])
        got = await asyncio.gather(*(look(b, s, w, h, t, origin) for s in SLUGS for w, h, t in ((1440, 900, "desktop"), (390, 844, "phone")))); await b.close()
    ids = {s: set(f["ids"]) for s, _, f, _ in got}; linked, wrong = set(), []
    for slug, tag, f, bad in got:
        here = HOME + (slug and slug + "/"); say = lambda m: wrong.append(f"{slug or 'home'} {tag}: {m}")
        for m in bad: say(m)
        if f["canonical"] != here or f["ogurl"] != here: say(f"address is {f['canonical']} / {f['ogurl']}")
        if f["noindex"]: say("hidden from search")
        if f["h1"] != 1: say(f"{f['h1']} main headings")
        if not 25 <= len(f["title"]) <= 70: say(f"title is {len(f['title'])} letters")
        if not 90 <= len(f["desc"]) <= 165: say(f"description is {len(f['desc'])} letters")
        if f["noalt"] or f["broken"] or f["stretched"]: say(f"images {f['noalt']} {f['broken']} {f['stretched']}")
        if f["overflow"] > 0: say(f"scrolls sideways by {f['overflow']}")
        if not f["ld"]: say("no structured data")
        for t in f["ld"]: json.loads(t)
        for l in f["links"]:
            if not l.startswith(origin + BASE): continue
            path, _, anchor = l[len(origin + BASE):].partition("#"); path = path.strip("/")
            if path not in ids: say(f"dead link {l}")
            elif anchor and anchor not in ids[path]: say(f"no #{anchor} on /{path}")
            if path != slug: linked.add(path)
        if tag == "desktop": print(f"{slug or 'home'}: {f['words']} words, title {len(f['title'])}, description {len(f['desc'])}")
    for what in ("title", "desc"):
        if len({f[what] for _, _, f, _ in got}) != len(SLUGS): wrong.append(f"two pages share a {what}")
    listed = set(re.findall(r"<loc>(.*?)</loc>", (SITE / "sitemap.xml").read_text()))
    if listed != {HOME + (s and s + "/") for s in SLUGS}: wrong.append("sitemap.xml doesn't match the pages")
    if set(SLUGS) - linked: wrong.append(f"nothing links to {set(SLUGS) - linked}")
    print("\n".join(wrong) or "all pages fine"); sys.exit(bool(wrong))
asyncio.run(main())
