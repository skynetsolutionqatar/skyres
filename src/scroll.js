import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { $, $$ } from './utils.js';

gsap.registerPlugin(ScrollTrigger);

/** Lenis, parallax and reveals. All of it is skipped under reduced motion. */
export function initScroll() {
  let lenis = null;

  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    lenis = new Lenis();
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const photo = $('#photo');
    gsap.fromTo(
      photo,
      { y: -28 },
      { y: 28, ease: 'none', scrollTrigger: { trigger: photo.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } },
    );

    const rise = (targets, trigger, vars) =>
      gsap.from(targets, {
        y: 40,
        opacity: 0,
        duration: 0.7,
        ease: 'power3.out',
        scrollTrigger: { trigger, start: 'top 88%', once: true },
        ...vars,
      });
    $$('[data-reveal]').forEach((el) => rise(el, el));
    rise('#kitchen-list > li', '#kitchen-list', { stagger: 0.07, y: 28 });
    rise('#rail > button', '#rail', { stagger: 0.06, y: 60, ease: 'back.out(1.4)', clearProps: 'transform,opacity' });
    gsap.from('#wordmark', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: '#wordmark', start: 'top bottom', end: 'bottom bottom', scrub: true } });

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenis = null;
    };
  });

  const scrollTo = (hash) => {
    const el = $(hash);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.2 });
    else el.scrollIntoView();
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const hash = a.getAttribute('href');
    history.replaceState(null, '', hash);
    scrollTo(hash);
  });

  return { scrollTo, refresh: () => ScrollTrigger.refresh() };
}
