import gsap from 'gsap';
import { DISHES } from './data.js';
import { $, $$, dur, mod, project, reduced, tracker } from './utils.js';

const N = DISHES.length;
/** Signed distance of dish i from position p on the loop. */
const gap = (i, p) => mod(i - p + N / 2, N) - N / 2;
const mix = (a, b, t) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * t)).join(' ')})`;

export function initHero({ onDish, onAdd, pulse }) {
  const stage = $('#stage');
  stage.innerHTML =
    DISHES.map(() => '<div class="hero-word" aria-hidden="true"></div>').join('') +
    DISHES.map(
      (d) => `<div class="hero-dish" style="--w:${d.w}">
        <div class="shadow-oval right-[6%] -bottom-[7%] left-[6%] h-[24%]"></div>
        <img src="${d.img}" alt="" draggable="false" class="relative block w-full">
      </div>`,
    ).join('');

  const words = $$('.hero-word', stage);
  const dishes = $$('.hero-dish', stage);
  const pos = { p: 1 };
  const fly = { x: 0, y: 0, s: 1 };
  let current = 1;
  let target = 1;
  let flying = false;
  let drag = null;

  const unit = () => Math.min(760, stage.offsetWidth * 0.66);

  function paint() {
    const { p } = pos;
    const U = unit();
    const W = stage.offsetWidth;

    dishes.forEach((el, i) => {
      const d = gap(i, p);
      const far = Math.abs(d);
      const here = far < 0.5;
      el.style.transform = `translateX(-50%) translate(${d * U}px, ${far * far * -26}px) scale(${1 - 0.42 * Math.min(1, far)})`;
      el.style.opacity = Math.max(0, Math.min(1, 2.3 - far * 1.1));
      el.style.zIndex = here ? 3 : 2;
      const f = here ? fly : { x: 0, y: 0, s: 1 };
      const [shadow, img] = el.children;
      img.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${d * 26}deg) scale(${Math.max(0, f.s)})`;
      shadow.style.opacity = here ? Math.max(0, f.s) : 1;
    });

    words.forEach((el, i) => {
      const d = gap(i, p);
      el.style.transform = `translateX(${d * W * 0.5}px)`;
      el.style.opacity = Math.max(0, 1 - Math.abs(d) * 1.7);
    });

    const base = Math.floor(p);
    const f = p - base;
    const t = f * f * (3 - 2 * f);
    const a = DISHES[mod(base, N)];
    const b = DISHES[mod(base + 1, N)];
    // Set on the root so the hero and its drip edge share one colour.
    document.documentElement.style.setProperty('--bg', mix(a.bg, b.bg, t));
    document.documentElement.style.setProperty('--wd', mix(a.wd, b.wd, t));

    const c = mod(Math.round(p), N);
    if (c !== current) {
      current = c;
      onDish(c);
    }
  }

  function roll(to, vars = {}) {
    target = to;
    gsap.to(pos, { p: to, duration: dur(0.7), ease: 'back.out(1.1)', overwrite: true, onUpdate: paint, onComplete: paint, ...vars });
    if (reduced.matches) {
      pos.p = to;
      paint();
    }
  }

  const step = (n) => roll(Math.round(gsap.isTweening(pos) ? target : pos.p) + n);
  const show = (i) => roll(Math.round(pos.p) + gap(i, Math.round(pos.p)));

  $('#prev').addEventListener('click', () => step(-1));
  $('#next').addEventListener('click', () => step(1));

  stage.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    gsap.killTweensOf(pos);
    drag = { x: e.clientX, p: pos.p, live: false, track: tracker(), U: unit() };
  });
  stage.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.live) {
      if (Math.abs(e.clientX - drag.x) < 8) return;
      drag.live = true;
      drag.x = e.clientX;
      stage.setPointerCapture(e.pointerId);
      stage.style.cursor = 'grabbing';
    }
    pos.p = drag.p - (e.clientX - drag.x) / drag.U;
    paint();
    drag.track.push(pos.p);
  });
  const release = (e) => {
    if (!drag) return;
    const g = drag;
    drag = null;
    stage.style.cursor = '';
    if (!g.live) {
      // A tap on a neighbouring dish brings it to the middle.
      const r = stage.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      roll(Math.round(pos.p) + (e.type === 'pointerup' && Math.abs(x) > g.U * 0.55 ? Math.sign(x) : 0));
      return;
    }
    const n = Math.round(g.p);
    const rest = Math.round(pos.p + project(g.track.speed()));
    roll(gsap.utils.clamp(n - 3, n + 3, rest), { duration: dur(0.8) });
  };
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);

  /** The dish on show flies into the cart, then a fresh one pops in. */
  $('#add').addEventListener('click', () => {
    const i = current;
    if (reduced.matches || flying) return onAdd(i);
    flying = true;
    const from = dishes[i].getBoundingClientRect();
    const to = $('#cart').getBoundingClientRect();
    const x = to.left + to.width / 2 - from.left - from.width / 2;
    const y = to.top + to.height / 2 - from.top - from.height / 2;
    gsap
      .timeline({ onUpdate: paint })
      .to(fly, { x, s: 0.07, duration: 0.55, ease: 'power2.in' })
      .to(fly, { y, duration: 0.55, ease: 'back.in(1.6)' }, 0)
      .add(() => {
        onAdd(i);
        pulse();
        Object.assign(fly, { x: 0, y: 0, s: 0 });
      })
      .to(fly, { s: 1, duration: 0.45, ease: 'back.out(1.8)' })
      .add(() => {
        flying = false;
      });
  });

  new ResizeObserver(paint).observe(stage);

  // Entrance: the loop spins in from two dishes back.
  if (!reduced.matches) {
    pos.p = -1;
    paint();
    roll(1, { duration: 1.4 });
  } else paint();

  return {
    show,
    get current() {
      return current;
    },
    setText(t) {
      words.forEach((el, i) => (el.textContent = t.dishes[i][0]));
      dishes.forEach((el, i) => (el.querySelector('img').alt = t.dishes[i][1]));
    },
  };
}
