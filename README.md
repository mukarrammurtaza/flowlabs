# flowLabs

The flowLabs website. Plain HTML, CSS and JavaScript, with one Three.js scene. Everything that gets hosted is in `site/`.

## Run it

```bash
python3 -m http.server 4173 --directory site
```

Then open http://localhost:4173. It needs a server because the scripts are JavaScript modules, so opening `index.html` directly won't work.

## Settings

1. **Email.** Put your address in `site/config.js`. Until then the main buttons go to Upwork. Once it's set they become "Email us" and Upwork no longer appears.
2. **Address.** Search engines and social previews use `https://mukarrammurtaza.github.io/flowlabs/`. If the site moves, replace that address in every `site/**/index.html`, `site/sitemap.xml` and `tools/pages.py`.

## Change it

- Words and layout: `site/index.html` and `site/style.css`. No build step.
- Job pages: `site/invoice-automation/`, `site/fix-ai-agents/`, `site/ai-lead-follow-up/`, `site/ai-lead-generation/` and `site/custom-hr-system/`, one `index.html` each. If you add one, link to it from the home page, add it to `site/sitemap.xml` and run `tools/pages.py`.
- Colours: the variables at the top of `site/style.css`. The 3D scene reads the same ones.
- The 3D scene: edit `src/scene.js`, then run `tools/build.sh` (needs `esbuild`, from `brew install esbuild`).

## Prices

Prices and times are in `site/index.html` (the `prices` block), and in the "What it costs" part and the `offers` data near the top of `site/invoice-automation/`, `site/ai-lead-follow-up/`, `site/ai-lead-generation/` and `site/fix-ai-agents/`. Change them together.

## Put it online for free

GitHub Pages publishes the `site/` folder through `.github/workflows/pages.yml`. It is switched off until you turn it on:

1. Create the public repo `flowlabs` and push `main`.
2. In the repo, open Settings, Pages, and set Source to "GitHub Actions".
3. In Settings, Secrets and variables, Actions, Variables, add `PUBLISH_SITE` with the value `yes`.
4. In Actions, run "Publish site". After that, every push that changes `site/` publishes it.

All links inside the site are relative, so it also works on any other static host: upload the `site/` folder.

## Add a project

In `site/index.html`, find `NEXT PROJECT`. Copy the Lead Agents block (`<article class="project leads">`) there, swap in the new screenshot, words, results and link, and change the heading "Two demos you can check yourself" to "Three". Add numbers only once the tests are final.

## Search engines

`site/sitemap.xml` lists every page. The `.txt` file beside it is a public IndexNow key, which lets you tell Bing and others about a changed page. Google needs its own sign-up: add the site in Google Search Console and submit the sitemap there.

## Tools

The Python tools need `playwright` and `pillow`, plus Google Chrome. Start the site on port 4173 first.

| Command | What it does |
|---|---|
| `tools/shots.py OUT 1440x900,390x844` | Screenshots each section, reports console errors and sideways overflow |
| `tools/check.py OUT` | Frame rate, page weight, layout shift, keyboard order, and the page without JavaScript or WebGL |
| `tools/subpath.py OUT` | Checks the site under `/flowlabs/`, the way GitHub Pages serves it |
| `tools/pages.py OUT` | Checks every page's title, description, address, links, pictures and layout. Add `https://mukarrammurtaza.github.io` to check the live site |
| `tools/stills.py` | Rebuilds the social image, icons and fallback pictures |

## Credits

[Three.js](https://threejs.org) (MIT). Zalando Sans and Zalando Sans Expanded (SIL Open Font License).
