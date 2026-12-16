'use client';
import { useRef, useState } from 'react';
import Pic from './Pic';
import Tabs from './Tabs';
import Sheet from './Sheet';
import { ROOMS, INROOM, SUITEROOM, CLUB } from '@/lib/data';
import { gsap, useEntrance, useGSAP, still } from '@/lib/motion';
const ids = ROOMS.map((r) => r.id);
export default function Rooms({ ask }) {
  const root = useRef(null), fn = useRef({}), [i, setI] = useState(0), [used, setUsed] = useState(false);
  useEntrance(root, () => fn.current.peek?.());
  useGSAP((_, safe) => {
    const q = gsap.utils.selector(root), stage = q('.stage')[0], cloth = q('.cloth')[0], imgs = q('.stage img'), s = { i: 0, side: 1, v: 0, busy: false };
    // v: 0 = this room, 1 = next room. The curtain starts on s.side (1 = right) and crosses to the other.
    const paint = (v, next) => {
      const x = s.side > 0 ? 1 - v : v, w = 1 + Math.sin(Math.PI * v) * 2.2;
      cloth.style.transformOrigin = `${x * 100}% 50%`;
      cloth.style.transform = `translate3d(${(x * (stage.clientWidth - cloth.offsetWidth)).toFixed(1)}px,0,0) scaleX(${w.toFixed(3)})`;
      if (next != null) imgs[next].style.clipPath = s.side > 0 ? `inset(0 0 0 ${x * 100}%)` : `inset(0 ${(1 - x) * 100}% 0 0)`;
    };
    const lift = (next) => imgs.forEach((m, n) => { m.style.zIndex = n === next ? 2 : n === s.i ? 1 : 0; m.style.visibility = n === next || n === s.i ? 'visible' : 'hidden'; if (n !== next) m.style.clipPath = 'none'; });
    const settle = (next, to) => {
      s.busy = true; const p = { v: s.v };
      gsap.to(p, { v: to, duration: still() ? 0 : 0.35 + Math.abs(to - s.v) * 0.75, ease: 'power3.inOut', onUpdate: () => { s.v = p.v; paint(p.v, next); }, onComplete: () => {
        if (to === 1) { s.i = next; s.side *= -1; }
        s.v = 0; s.busy = false; lift(s.i); paint(0); setI(s.i);
      } });
    };
    fn.current = {
      pick: safe((n) => { if (s.busy || n === s.i) return; setUsed(true); setI(n); lift(n); paint(0, n); settle(n, 1); }),
      peek: safe(() => { if (s.busy || s.v) return; s.busy = true; const n = (s.i + 1) % 3, p = { v: 0 }; lift(n); paint(0, n);
        gsap.timeline({ onComplete: () => { s.busy = false; lift(s.i); paint(0); } }).to(p, { v: 0.16, duration: 0.7, ease: 'power2.out', onUpdate: () => paint(p.v, n) }, 0.4).to(p, { v: 0, duration: 0.7, ease: 'power2.inOut', onUpdate: () => paint(p.v, n) }); }),
    };
    lift(0); paint(0);
    let g = null;
    const down = safe((e) => { if (s.busy) return; g = { x: e.clientX, moved: false, n: (s.i + 1) % 3 }; cloth.setPointerCapture(e.pointerId); });
    const move = safe((e) => { if (!g) return; const dx = (g.x - e.clientX) * s.side; if (!g.moved) { if (Math.abs(dx) < 4) return; g.moved = true; lift(g.n); setUsed(true); } s.v = gsap.utils.clamp(0, 1, dx / (stage.clientWidth * 0.9)); paint(s.v, g.n); });
    const up = safe(() => { if (!g) return; const { moved, n } = g; g = null; if (!moved) return fn.current.pick(n); settle(n, s.v > 0.22 ? 1 : 0); });
    const evs = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]; evs.forEach(([a, b]) => cloth.addEventListener(a, b));
    const ro = new ResizeObserver(() => !s.busy && paint(0)); ro.observe(stage);
    return () => { ro.disconnect(); evs.forEach(([a, b]) => cloth.removeEventListener(a, b)); };
  }, { scope: root });
  const r = ROOMS[i];
  return (<section id="rooms" className="rooms fit" ref={root}>
    <div className="text">
      <h2 data-in="">Draw the curtain on your room</h2>
      <Tabs items={ids} value={r.id} onPick={(t) => fn.current.pick(ids.indexOf(t))} label="Room type" panel="room-panel" />
      <div id="room-panel" role="tabpanel" aria-label={r.id} data-in=""><p className="fact">{r.facts}</p><p className="para">{r.text}</p></div>
      <div className="row" data-in=""><button className="btn dark" onClick={() => ask({ topic: 'Room stay', room: r.id })}>Book this room</button>
        <Sheet label="In every room" title="In every room"><p>{INROOM}</p><p>{SUITEROOM}</p></Sheet>
        <Sheet label="The Eight Club" title="The Eight Club"><p>Members get these benefits when they stay:</p><ul>{CLUB.map((c) => <li key={c}>{c}</li>)}</ul><button className="btn" data-close="" onClick={() => ask({ topic: 'The Eight Club' })}>Ask to join</button></Sheet></div>
    </div>
    <div className="stage">
      {ROOMS.map((x, n) => <Pic key={x.id} src={x.img} alt={n === i ? `The ${x.id} room` : ''} draggable="false" />)}
      <div className="cloth" aria-hidden="true">{!used && <b>Drag</b>}</div>
    </div>
  </section>);
}
