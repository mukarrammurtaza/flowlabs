import { EMAIL } from './config.js';

// Email first, Upwork second, once an address is set in config.js.
if (EMAIL) {
  document.querySelectorAll('[data-contact]').forEach((a) => {
    a.href = `mailto:${EMAIL}?subject=${encodeURIComponent('A project for flowLabs')}`;
    a.textContent = a.dataset.contact;
    a.removeAttribute('rel');
  });
  document.querySelectorAll('[data-second]').forEach((el) => { el.hidden = false; });
  document.querySelectorAll('[data-address]').forEach((el) => { el.textContent = EMAIL; el.hidden = false; });
}

// The header follows once the hero's own has scrolled away.
const mark = document.body.appendChild(Object.assign(document.createElement('i'), { ariaHidden: 'true' }));
mark.style.cssText = 'position:absolute;top:0;height:110px;width:1px;pointer-events:none';
new IntersectionObserver(([e]) => document.documentElement.classList.toggle('is-scrolled', !e.isIntersecting)).observe(mark);

// The 3D scene is an addition: the page is complete without it.
const canvas = document.querySelector('.line');
const root = document.documentElement;
const q = new URLSearchParams(location.search);
const boot = async () => {
  try {
    const probe = document.createElement('canvas').getContext('webgl2');
    if (!probe) throw new Error('no WebGL');
    probe.getExtension('WEBGL_lose_context')?.loseContext();
    const { start } = await import('./assets/scene.js');
    root.classList.add('has-3d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const line = start(canvas, { still, manual: q.has('record') });
    root.classList.add('is-ready');
    if (q.has('record')) window.line = line;
  } catch (err) {
    root.classList.remove('has-3d', 'is-ready');
    root.classList.add('no-3d');
    console.info('3D scene skipped:', err.message);
  }
};
if (!canvas) { /* the job pages have no scene */ }
else if (document.readyState === 'complete') boot(); else addEventListener('load', boot, { once: true });
