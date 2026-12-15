import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect } from 'react';

gsap.registerPlugin(ScrollTrigger);

const CLEAR = 'clipPath,transform,translate,rotate,scale,opacity,visibility';

/** Section choreography, hero media, depth parallax and button press feedback. */
export function useSiteMotion(enabled: boolean, routeKey: string) {
  useEffect(() => {
    if (!enabled) return;
    const seen = new WeakSet<Element>();
    const added: HTMLElement[] = [];
    const ctx = gsap.context(() => {});

    const hero = (s: HTMLElement) => {
      const frame = s.querySelector<HTMLElement>('[data-hero-frame]');
      if (!frame) return;
      const img = frame.querySelector('img');
      if (img) gsap.fromTo(img, { scale: 0.6, rotate: -12, autoAlpha: 0 }, { scale: 1, rotate: 0, autoAlpha: 1, duration: 1.9, ease: 'expo.out' });
      gsap.to(frame, { yPercent: 14, scale: 0.94, ease: 'none',
        scrollTrigger: { trigger: s, start: 'top top', end: 'bottom top', scrub: 0.6 } });
    };

    const section = (s: HTMLElement) => {
      if (s.id === 'home') return hero(s);
      const gallery = s.id === 'gallery';
      // Gallery images carry their own scroll drift, so only clip them (never overwrite transform).
      const imgs = s.querySelectorAll('img');
      const cards = s.id === 'menu' ? [] : s.querySelectorAll(gallery ? 'button:has(img)' : '.grid > *');
      const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 78%', once: true } });

      if (cards.length) tl.from(cards, { y: 80, autoAlpha: 0, scale: 0.92, duration: 0.8,
        stagger: 0.13, ease: 'power3.out', clearProps: CLEAR }, 0.2);
      if (s.id !== 'menu' && imgs.length) tl.fromTo(imgs,
        { clipPath: 'inset(100% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.1, stagger: 0.1,
          ease: 'power4.out', clearProps: 'clipPath' }, 0.25);

      // Crust rings drifting at two different speeds (skipped where a section pins content).
      if (s.querySelector('.sticky')) return;
      s.classList.add('fx-host');
      [[1, -180], [2, 240]].forEach(([n, travel]) => {
        const ring = document.createElement('span');
        ring.setAttribute('aria-hidden', 'true');
        ring.className = `fx-ring fx-ring-${n}`;
        s.prepend(ring);
        added.push(ring);
        gsap.fromTo(ring, { y: -travel, rotate: 0 }, { y: travel, rotate: travel, ease: 'none',
          scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: 0.8 } });
      });
    };

    const scan = () => document.querySelectorAll<HTMLElement>('main section').forEach((s) => {
      if (seen.has(s)) return;
      seen.add(s);
      ctx.add(() => section(s));
    });

    let timer = 0;
    const refresh = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 200);
    };
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    const ro = new ResizeObserver(refresh);
    ro.observe(document.body);
    scan();

    const press = (e: Event) => {
      const b = (e.target as Element).closest('button');
      b?.animate([{ scale: '1' }, { scale: '0.86' }, { scale: '1.08' }, { scale: '1' }],
        { duration: 420, easing: 'ease-out' });
    };
    document.addEventListener('click', press, true);

    return () => {
      mo.disconnect();
      ro.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener('click', press, true);
      ctx.revert();
      added.forEach((n) => n.remove());
    };
  }, [enabled, routeKey]);
}
