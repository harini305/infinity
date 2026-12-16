'use client';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
gsap.registerPlugin(ScrollTrigger, useGSAP);
export { gsap, ScrollTrigger, useGSAP };
export const still = () => typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
export const signal = (detail) => window.dispatchEvent(new CustomEvent('i8:signal', { detail }));
// One entrance per section. Nothing is hidden beforehand: the tween starts as the section arrives.
export function useEntrance(ref, build) {
  useGSAP(() => {
    if (still()) return;
    ScrollTrigger.create({ trigger: ref.current, start: 'top 78%', once: true, onEnter: () => {
      const q = gsap.utils.selector(ref), tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      if (q('[data-in]').length) tl.from(q('[data-in]'), { y: 26, opacity: 0, duration: 0.7, stagger: 0.07, clearProps: 'transform,opacity' }, 0);
      build?.(tl, q);
    } });
  }, { scope: ref });
}
