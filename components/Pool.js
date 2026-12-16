'use client';
import { useRef, useState } from 'react';
import LiveBackground from './LiveBackground';
import { TRAYS } from '@/lib/data';
import { gsap, useEntrance, useGSAP, signal, still } from '@/lib/motion';
// Resting places in the water, as fractions of the free area (centre points).
const HOME = [[0.19, 0.25], [0.52, 0.25], [0.85, 0.28], [0.35, 0.75], [0.69, 0.76]];
export default function Pool({ extras, toggle }) {
  const root = useRef(null), [open, setOpen] = useState(-1);
  useEntrance(root);
  useGSAP(() => {
    const water = root.current.querySelector('.water'), els = [...water.querySelectorAll('.tray')], mm = matchMedia('(min-width: 900px)');
    const quiet = still(), clamp = gsap.utils.clamp;
    let b = [], W = 1, H = 1, R = 1, vis = false, g = null, wake = 0;
    const draw = (t) => b.forEach((o) => { const bob = quiet ? 0 : Math.sin(t * 0.8 + o.k * 1.7) * 5; els[o.k].style.transform = mm.matches ? `translate3d(${(o.x - R).toFixed(1)}px,${(o.y - R + bob).toFixed(1)}px,0)` : ''; });
    const size = () => {
      W = water.clientWidth; H = water.clientHeight; R = els[0].offsetWidth / 2;
      b = els.map((_, k) => { const hx = clamp(R, W - R, HOME[k][0] * W), hy = clamp(R, H - R, HOME[k][1] * H); return { x: hx, y: hy, vx: 0, vy: 0, hx, hy, k }; }); draw(0);
    };
    const tick = (t, ms) => {
      if (!vis || !mm.matches) return; const dt = Math.min(0.033, ms / 1000), f = Math.exp(-dt * 1.15);
      for (const o of b) {
        if (g?.o === o) continue;
        o.vx = (o.vx + (o.hx - o.x) * 0.9 * dt) * f; o.vy = (o.vy + (o.hy - o.y) * 0.9 * dt) * f; o.x += o.vx * dt; o.y += o.vy * dt;
        if (o.x < R || o.x > W - R) { o.x = clamp(R, W - R, o.x); o.vx *= -0.5; } if (o.y < R || o.y > H - R) { o.y = clamp(R, H - R, o.y); o.vy *= -0.5; }
      }
      for (let a = 0; a < 5; a++) for (let c = a + 1; c < 5; c++) {
        const p = b[a], q = b[c], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy) || 1, o = R * 2 - d;
        if (o <= 0) continue; const nx = dx / d, ny = dy / d;
        if (g?.o !== p) { p.x -= nx * o / 2; p.y -= ny * o / 2; p.vx -= nx * o * 4; p.vy -= ny * o * 4; } if (g?.o !== q) { q.x += nx * o / 2; q.y += ny * o / 2; q.vx += nx * o * 4; q.vy += ny * o * 4; }
      }
      draw(t);
    };
    const down = (e) => { const el = e.target.closest('.tray'); if (!el || !mm.matches || quiet || e.pointerType === 'touch' || e.target.closest('.add')) return; const o = b[els.indexOf(el)]; g = { o, sx: e.clientX, sy: e.clientY, ox: o.x, oy: o.y, px: e.clientX, py: e.clientY, pt: performance.now(), moved: false }; };
    const move = (e) => {
      if (!g) return; const n = performance.now(), d = Math.max(8, n - g.pt) / 1000;
      if (!g.moved && Math.hypot(e.clientX - g.sx, e.clientY - g.sy) < 6) return; g.moved = true; root.current.classList.add('dragging');
      g.o.x = clamp(R, W - R, g.ox + e.clientX - g.sx); g.o.y = clamp(R, H - R, g.oy + e.clientY - g.sy); g.o.vx = clamp(-900, 900, (e.clientX - g.px) / d); g.o.vy = clamp(-900, 900, (e.clientY - g.py) / d); g.px = e.clientX; g.py = e.clientY; g.pt = n;
      if (n - wake > 260) { wake = n; const r = root.current.getBoundingClientRect(); signal({ kind: 'wake', x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }); }
    };
    const up = () => { if (!g) return; if (g.moved) water.dataset.dragged = performance.now(); g = null; root.current?.classList.remove('dragging'); };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '-90px 0px -8px 0px' }); io.observe(root.current);
    const ro = new ResizeObserver(size); ro.observe(water); size(); if (!quiet) gsap.ticker.add(tick);
    water.addEventListener('pointerdown', down); addEventListener('pointermove', move, { passive: true }); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    return () => { io.disconnect(); ro.disconnect(); gsap.ticker.remove(tick); water.removeEventListener('pointerdown', down); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
  }, { scope: root });
  const tap = (e, k) => { if (performance.now() - (+e.currentTarget.closest('.water').dataset.dragged || -999) < 80) return; setOpen(open === k ? -1 : k); };
  return (<section id="pool" className="pool fit has-live" ref={root}>
    <LiveBackground kind="pool" />
    <div className="text" data-copy="">
      <h2 data-in="">Pull one over to the edge</h2>
      <p className="para" data-in="">Breakfast in the pool, an outdoor film night, a walk through a Balinese family home. <span className="desk-only">Drag a tray across the water and turn it over</span><span className="touch-only">Tap a tray to turn it over</span> to see the price and the hours.</p>
    </div>
    <div className="water">{TRAYS.map((t, k) => (
      <div key={t.id} className={`tray${open === k ? ' open' : ''}`}><div className="turn">
        <button className="face front" aria-expanded={open === k} onClick={(e) => tap(e, k)}><img src={t.img} alt="" loading="lazy" draggable="false" /><b>{t.id}</b></button>
        <div className="face back" onClick={(e) => !e.target.closest('.add') && open === k && setOpen(-1)}><strong>{t.id}</strong><span className="price">{t.price}</span><p>{t.text}</p><button className="btn small add" aria-pressed={extras.includes(t.id)} aria-label={`${extras.includes(t.id) ? 'Added' : 'Add to my stay'}: ${t.id}`} onClick={() => toggle(t.id)}>{extras.includes(t.id) ? 'Added' : 'Add to my stay'}</button></div>
      </div></div>))}</div>
  </section>);
}
