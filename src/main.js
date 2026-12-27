import '@fontsource/baloo-bhaijaan-2/800.css';
import '@fontsource/rubik/400.css';
import '@fontsource/rubik/600.css';
import './style.css';

import gsap from 'gsap';
import { DISHES, TEXT, WHATSAPP_NUMBER } from './data.js';
import { initHero } from './hero.js';
import { initStack } from './stack.js';
import { initScroll } from './scroll.js';
import { $, $$, dur } from './utils.js';

let lang = 'en';
let order = [];
const t = () => TEXT[lang];

function showDish(i) {
  const [, name, , desc] = t().dishes[i];
  $('#cur-name').textContent = name;
  $('#cur-desc').textContent = desc;
  $('#add').textContent = `${t().add}${t().comma}${t().currency(DISHES[i].price)}`;
}

function showOrder() {
  const { currency, dishes, comma, hello, total: totalLabel, empty } = t();
  const total = order.reduce((sum, o) => sum + DISHES[o.i].price, 0);
  const rows = DISHES.map((d, i) => ({ d, i, n: order.filter((o) => o.i === i).length })).filter((r) => r.n);

  $$('[data-total]').forEach((el) => (el.textContent = currency(total)));
  $('#summary').textContent = rows.length
    ? rows.map((r) => (r.n > 1 ? `${r.n} × ` : '') + dishes[r.i][1]).join(comma)
    : empty;
  $('#order').style.display = rows.length ? '' : 'none';
  const message = [hello, ...rows.map((r) => `${r.n} x ${dishes[r.i][1]}, ${currency(r.n * r.d.price)}`), `${totalLabel}: ${currency(total)}`].join('\n');
  $('#send').href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

const pulse = () => gsap.fromTo('#cart', { scale: 1 }, { scale: 1.1, duration: dur(0.13), yoyo: true, repeat: 1 });

const scroll = initScroll();
const stack = initStack({
  onChange(items) {
    order = items;
    showOrder();
  },
});
const hero = initHero({
  onDish(i) {
    showDish(i);
    gsap.fromTo('#info', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: dur(0.24), overwrite: true });
  },
  onAdd: (i) => stack.add(i),
  pulse,
});

// Kitchen rows bring their dish back to the hero.
$('#kitchen-list').innerHTML = DISHES.map(
  (d, i) => `<li><button type="button" data-i="${i}" class="press flex min-h-[66px] w-full items-center gap-4 border-b-2 border-ink py-1 text-start">
    <span class="grid h-[54px] w-[84px] flex-none place-items-center rounded-[27px]" style="background:rgb(${d.bg.join(' ')})"><img src="${d.img}" alt="" class="max-h-[46px] max-w-[66px]"></span>
    <span data-kitchen class="flex-auto font-display text-[25px] leading-[1.15]"></span>
    <span data-name></span>
  </button></li>`,
).join('');
$('#kitchen-list').addEventListener('click', (e) => {
  const row = e.target.closest('button');
  if (!row) return;
  hero.show(Number(row.dataset.i));
  scroll.scrollTo('#top');
});

function applyLang() {
  const text = t();
  document.documentElement.lang = lang;
  document.documentElement.dir = text.dir;
  $$('[data-i18n]').forEach((el) => (el.textContent = text[el.dataset.i18n]));
  $$('[data-i18n-alt]').forEach((el) => (el.alt = text[el.dataset.i18nAlt]));
  $('#lang').textContent = text.switchShort;
  $('#lang').setAttribute('aria-label', text.switchLabel);
  $('#stage').setAttribute('aria-label', text.flick);
  $('#prev').setAttribute('aria-label', text.prev);
  $('#next').setAttribute('aria-label', text.next);
  $$('#kitchen-list button').forEach((row, i) => {
    row.querySelector('[data-kitchen]').textContent = text.dishes[i][2];
    row.querySelector('[data-name]').textContent = text.dishes[i][1];
  });
  hero.setText(text);
  stack.setText(text);
  showDish(hero.current);
  showOrder();
}

$('#lang').addEventListener('click', () => {
  lang = lang === 'en' ? 'ar' : 'en';
  applyLang();
  gsap.fromTo('body', { opacity: 0.35 }, { opacity: 1, duration: dur(0.26) });
  scroll.refresh();
});

applyLang();
// The sample plate the page opens with.
stack.add(1);
stack.add(3);
document.fonts.ready.then(scroll.refresh);
