'use client';
import { useRef, useState } from 'react';
import LiveBackground from './LiveBackground';
import Pic from './Pic';
import Tabs from './Tabs';
import { PLACES } from '@/lib/data';
import { gsap, useEntrance, useGSAP, signal, still } from '@/lib/motion';
const FLOORS = ['Lobby', '2nd floor', 'Rooftop'], FIRST = [0, 2, 3];
const short = (p) => p.name.replace('Infinity ', '').replace(' Bar & Lounge', '');
export default function Inside({ ask }) {
  const root = useRef(null), fn = useRef({}), [i, setI] = useState(0), [shown, setShown] = useState(0), [at, setAt] = useState(0);
  useEntrance(root, () => fn.current.arrive?.());
  useGSAP((_, safe) => {
    const q = gsap.utils.selector(root), car = q('.car')[0], rail = q('.rail')[0], door = q('.door')[0], o = { p: 0 }, d = { x: -101 };
    let tl = null, place = 0, g = null;
    const step = () => rail.clientHeight / 3;
    const doorAt = () => { door.style.transform = `translate3d(${d.x}%,0,0)`; };
    const paint = () => { car.style.transform = `translate3d(0,${(-o.p * step()).toFixed(1)}px,0)`; signal({ kind: 'lift', pos: o.p }); setAt(Math.round(o.p)); };
    const ride = safe((n, quick) => {
      const f = PLACES[n].floor, dist = Math.abs(f - o.p); place = n; setI(n); tl?.kill();
      if (still()) { o.p = f; paint(); setShown(n); d.x = -101; doorAt(); return; }
      tl = gsap.timeline().to(d, { x: 0, duration: d.x > -1 ? 0.01 : 0.4, ease: 'power2.inOut', onUpdate: doorAt });
      if (dist > 0.01) tl.to(o, { p: f, duration: quick ? 0.3 + dist * 0.5 : 0.7 + dist * 0.55, ease: 'power2.inOut', onUpdate: paint });
      tl.call(() => setShown(n)).to(d, { x: -101, duration: 0.65, ease: 'power3.inOut', onUpdate: doorAt }, '+=0.15');
    });
    fn.current = { ride, arrive: safe(() => { if (tl) return; d.x = 0; doorAt(); tl = gsap.timeline().to(d, { x: -101, duration: 0.9, ease: 'power3.inOut', onUpdate: doorAt }, 0.35); }) };
    const down = safe((e) => { g = { y: e.clientY, p: o.p }; tl?.kill(); car.setPointerCapture(e.pointerId); tl = gsap.timeline().to(d, { x: 0, duration: 0.3, ease: 'power2.out', onUpdate: doorAt }); });
    const move = (e) => { if (!g) return; o.p = gsap.utils.clamp(0, 2, g.p + (g.y - e.clientY) / step()); paint(); };
    const up = safe(() => { if (!g) return; g = null; const f = Math.round(o.p); ride(PLACES[place].floor === f ? place : FIRST[f], true); });
    const evs = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]; evs.forEach(([a, b]) => car.addEventListener(a, b));
    const ro = new ResizeObserver(paint); ro.observe(rail);
    return () => { ro.disconnect(); tl?.kill(); evs.forEach(([a, b]) => car.removeEventListener(a, b)); };
  }, { scope: root });
  const p = PLACES[i], v = PLACES[shown], same = PLACES.filter((x) => x.floor === p.floor);
  const key = (e) => { const d = { ArrowUp: 1, ArrowDown: -1 }[e.key]; if (!d) return; e.preventDefault(); const f = Math.min(2, Math.max(0, p.floor + d)); if (f !== p.floor) { fn.current.ride(FIRST[f]); e.currentTarget.querySelector(`[data-f="${f}"]`)?.focus(); } };
  return (<section id="inside" className="inside fit has-live" ref={root}>
    <LiveBackground kind="shaft" />
    <div className="shaft" role="group" aria-label="Lift" onKeyDown={key}><div className="rail">
      {[2, 1, 0].map((f) => <button key={f} data-f={f} className="floor" style={{ '--f': f }} aria-pressed={p.floor === f} onClick={() => fn.current.ride(FIRST[f])}>{FLOORS[f]}</button>)}
      <div className="car" aria-hidden="true"><span>{['L', '2', 'R'][at]}</span></div></div></div>
    <div className="cabin"><Pic src={v.img} alt={v.alt} /><div className="door" aria-hidden="true"><i /></div></div>
    <div className="text">
      <h2 data-in="">Take the lift</h2>
      <Tabs items={same.map(short)} value={short(p)} label={`Places on ${FLOORS[p.floor]}`} panel="place-panel" onPick={(t) => { const n = PLACES.findIndex((x) => short(x) === t); if (n !== i) fn.current.ride(n); }} />
      <div id="place-panel" role="tabpanel" aria-label={p.name} aria-live="polite" data-in=""><h3>{p.name}</h3><p className="fact">{p.hours}</p><p className="para">{p.text}</p></div>
      <button className="btn" data-in="" onClick={() => ask({ topic: p.name })}>Ask about this</button>
    </div>
  </section>);
}
