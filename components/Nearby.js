'use client';
import { useRef, useState } from 'react';
import { NEARBY } from '@/lib/data';
import Rise from './Rise';
import { useEntrance } from '@/lib/motion';
export default function Nearby() {
  const root = useRef(null), [i, setI] = useState(0), [seen, setSeen] = useState(false), n = NEARBY[i];
  // On arrival the windows open like an iris, left to right, while each photo settles; then the names rise.
  useEntrance(root, (tl, q) => {
    setSeen(true);
    tl.fromTo(q('.lens'), { clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(50.5% at 50% 50%)', duration: 0.95, stagger: 0.11, ease: 'power3.inOut', clearProps: 'clipPath' }, 0.1)
      .from(q('.port b'), { y: 16, opacity: 0, duration: 0.5, stagger: 0.11, clearProps: 'transform,opacity' }, 0.7);
  });
  const key = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key]; if (!d) return; e.preventDefault(); const t = (i + d + 8) % 8; setI(t); e.currentTarget.children[t].focus(); };
  return (<section id="nearby" className="nearby fit" ref={root}>
    <div className="text"><h2 key={`h${seen}`}><Rise text="Eight places, one address" step={70} /></h2>
      <div aria-live="polite" className="story"><div key={`${i}${seen}`}><h3><Rise text={n.id} from={80} step={60} /></h3><p className="para"><Rise text={n.text} from={180} /></p></div></div></div>
    <div className="ports" role="group" aria-label="Places near the hotel" onKeyDown={key}>
      {NEARBY.map((p, k) => (<button key={p.id} className="port" aria-pressed={k === i} tabIndex={k === i ? 0 : -1} onClick={() => setI(k)}>
        <span className="hole"><span className="lens"><img src={p.img} alt="" loading="lazy" /><i className="pane" /></span></span><b>{p.id}</b></button>))}
    </div>
  </section>);
}
