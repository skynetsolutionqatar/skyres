import gsap from 'gsap';
import { DISHES } from './data.js';
import { $, dur, project, reduced, soft, tracker } from './utils.js';

export function initStack({ onChange }) {
  const tower = $('#tower');
  const rail = $('#rail');
  const sway = { lean: 0 };
  let items = []; // bottom to top: { i, el, x, y, ty, r, n, out }
  let count = 0;
  let size = { w: 560, h: 600 };
  let text = null;

  const k = () => size.w / 560;
  const live = () => items.filter((o) => !o.out);

  function draw(o) {
    for (const it of o ? [o] : items) {
      const h = it.y / 220;
      const jitterX = ((it.n * 37) % 26) - 13;
      const jitterR = ((it.n * 53) % 9) - 4;
      it.el.style.transform = `translate(calc(-50% + ${it.x + jitterX + sway.lean * h}px), ${-it.y}px) rotate(${it.r + jitterR + sway.lean * 0.055 * (0.3 + h)}deg)`;
    }
  }

  /** Each dish rests on the ones below; a tall stack is squeezed to fit. */
  function settle(now = false) {
    const on = live();
    const top = on.length ? DISHES[on.at(-1).i] : null;
    let y = 0;
    const ys = on.map((o) => {
      const v = y;
      y += DISHES[o.i].up * k();
      return v;
    });
    const room = size.h - 96 * k() - (top ? (top.tw * 560 * k()) / top.ar : 0) - 24;
    const last = ys.at(-1) || 0;
    const q = last > room ? room / last : 1;
    on.forEach((o, j) => {
      const ty = ys[j] * q;
      if (!now && ty === o.ty) return;
      o.ty = ty;
      gsap.killTweensOf(o, 'y');
      if (now || reduced.matches) {
        o.y = ty;
        draw(o);
      } else gsap.to(o, { y: ty, duration: 0.5, ease: 'back.out(1.6)', onUpdate: () => draw(o) });
    });
  }

  function wobble(push) {
    if (reduced.matches) return;
    gsap.killTweensOf(sway);
    gsap.fromTo(sway, { lean: sway.lean + push }, { lean: 0, duration: 1.4, ease: 'elastic.out(1, 0.25)', onUpdate: () => draw() });
  }

  function place(o) {
    const d = DISHES[o.i];
    o.el.style.width = `${Math.round(d.tw * 560 * k())}px`;
    o.el.style.bottom = `${Math.round(66 * k())}px`;
  }

  function label(o) {
    o.el.setAttribute('aria-label', `${text.remove}: ${text.dishes[o.i][1]}`);
  }

  /** from: start offset of a thrown or tapped chip; without it the dish drops from above. */
  function add(i, from, velocity = [0, 0]) {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'stack-slot';
    el.innerHTML = `<span aria-hidden="true" class="shadow-oval right-[4%] -bottom-[8%] left-[4%] h-[26%]"></span>
      <img src="${DISHES[i].img}" alt="" draggable="false" class="pointer-events-none relative block w-full">`;
    const o = { i, el, n: ++count, out: false, ty: -1, x: from?.x ?? 0, y: from?.y ?? 900, r: from ? -10 : 8 };
    el.addEventListener('click', () => remove(o));
    items.push(o);
    place(o);
    label(o);
    tower.append(el);
    draw(o);

    settle();
    if (!reduced.matches) {
      // Carry some of the throw sideways before the dish comes home.
      gsap.to(o, {
        keyframes: { x: [o.x, o.x * 0.3 + velocity[0] * 0.05, 0], easeEach: 'sine.inOut' },
        duration: 0.6,
      });
      gsap.to(o, { r: 0, duration: 0.7, ease: 'back.out(2)', onUpdate: () => draw(o) });
      gsap.delayedCall(0.3, () => wobble((o.n % 2 ? 1 : -1) * 16));
    } else {
      o.x = 0;
      o.r = 0;
      draw(o);
    }
    onChange(live());
  }

  function remove(o) {
    if (dragged || o.out) return;
    o.out = true;
    const hadFocus = document.activeElement === o.el;
    o.el.style.pointerEvents = 'none';
    o.el.tabIndex = -1;
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    const done = () => {
      o.el.remove();
      items = items.filter((it) => it !== o);
    };
    gsap.killTweensOf(o);
    if (reduced.matches) done();
    else {
      gsap.to(o, { x: dir * 1100, r: dir * 70, duration: 0.6, ease: 'power2.in', onUpdate: () => draw(o), onComplete: done });
      gsap.to(o, { y: o.y + 120, duration: 0.6, ease: 'power2.out' });
      wobble(dir * -14);
    }
    settle();
    if (hadFocus) (live().at(-1)?.el ?? rail.querySelector('button')).focus({ preventScroll: true });
    onChange(live());
  }

  /* Drag the tower sideways and let go to make it wobble. */
  let drag = null;
  let dragged = false;
  tower.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    dragged = false;
    gsap.killTweensOf(sway);
    drag = { x: e.clientX - sway.lean, start: e.clientX, track: tracker() };
  });
  tower.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!dragged) {
      if (Math.abs(e.clientX - drag.start) < 8) return;
      dragged = true;
      tower.setPointerCapture(e.pointerId);
      tower.style.cursor = 'grabbing';
    }
    sway.lean = soft(e.clientX - drag.x, 420);
    draw();
    drag.track.push(sway.lean);
  });
  const release = () => {
    if (!drag) return;
    const push = dragged ? drag.track.speed() * 0.05 : 0;
    drag = null;
    tower.style.cursor = '';
    wobble(push);
    setTimeout(() => (dragged = false));
  };
  tower.addEventListener('pointerup', release);
  tower.addEventListener('pointercancel', release);

  /* Dishes under the plate: tap, or throw upwards. */
  rail.innerHTML = DISHES.map(
    (d) => `<button type="button" class="press chip min-w-0 cursor-grab touch-pan-y select-none rounded-[34px] px-2.5 pt-3.5 pb-4 text-ink" style="background:rgb(${d.bg.join(' ')})">
      <span class="grid h-[104px] place-items-center"><img src="${d.img}" alt="" draggable="false" class="pointer-events-none relative max-h-[100px] max-w-[94%]"></span>
      <span data-name class="mt-2 block font-semibold leading-tight"></span>
      <span data-cost class="block"></span>
    </button>`,
  ).join('');

  const chips = [...rail.children];

  chips.forEach((chip, i) => {
    const img = chip.querySelector('img');
    let g = null;
    let thrown = false;

    function launch(velocity = [0, 0]) {
      const r = img.getBoundingClientRect();
      const t = tower.getBoundingClientRect();
      add(
        i,
        reduced.matches ? null : { x: r.left + r.width / 2 - t.left - t.width / 2, y: t.bottom - 66 * k() - r.bottom },
        velocity,
      );
      gsap.killTweensOf(img);
      gsap.set(img, { x: 0, y: 0, zIndex: 'auto' });
      gsap.fromTo(img, { scale: 0 }, { scale: 1, duration: dur(0.45), ease: 'back.out(1.7)' });
    }

    chip.addEventListener('click', () => {
      if (!thrown) launch();
    });
    chip.addEventListener('pointerdown', (e) => {
      thrown = false;
      g = e.button ? null : { x: e.clientX, y: e.clientY, live: false, track: tracker() };
    });
    chip.addEventListener('pointermove', (e) => {
      if (!g) return;
      if (!g.live) {
        if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 8) return;
        g.live = true;
        thrown = true;
        gsap.killTweensOf(img);
        g.x = e.clientX - gsap.getProperty(img, 'x');
        g.y = e.clientY - gsap.getProperty(img, 'y');
        chip.setPointerCapture(e.pointerId);
        gsap.set(img, { zIndex: 9 });
        gsap.to(img, { scale: 1.18, duration: dur(0.25) });
      }
      const x = e.clientX - g.x;
      const y = e.clientY - g.y;
      gsap.set(img, { x, y });
      g.track.push(x, y);
    });
    const end = (ok) => {
      if (!g) return;
      const { live: moved, track } = g;
      g = null;
      if (!moved) return;
      const velocity = [track.speed(1), track.speed(2)];
      const r = img.getBoundingClientRect();
      const lands = r.top + r.height / 2 + project(velocity[1]) < rail.getBoundingClientRect().top - 20;
      if (ok && lands) launch(velocity);
      else gsap.to(img, { x: 0, y: 0, scale: 1, zIndex: 'auto', duration: dur(0.5), ease: 'back.out(1.4)' });
      setTimeout(() => (thrown = false));
    };
    chip.addEventListener('pointerup', () => end(true));
    chip.addEventListener('pointercancel', () => end(false));
  });

  new ResizeObserver(() => {
    const next = { w: Math.min(560, tower.offsetWidth), h: tower.offsetHeight };
    if (next.w === size.w && next.h === size.h) return;
    size = next;
    items.forEach(place);
    settle(true);
  }).observe(tower);

  return {
    add,
    setText(t) {
      text = t;
      items.forEach(label);
      chips.forEach((chip, i) => {
        const name = t.dishes[i][1];
        const cost = t.currency(DISHES[i].price);
        chip.querySelector('[data-name]').textContent = name;
        chip.querySelector('[data-cost]').textContent = cost;
        chip.setAttribute('aria-label', `${t.add}: ${name}, ${cost}`);
      });
    },
  };
}
