'use client';
import { useRef, useState } from 'react';
import Pic, { pick } from './Pic';
import Tabs from './Tabs';
import Sheet from './Sheet';
import { EVENTS, HALLS, PACKS } from '@/lib/data';
import { gsap, useEntrance, useGSAP, still } from '@/lib/motion';
const ids = EVENTS.map((e) => e.id), ROWS = 18, ALT = ['The ballroom set for a meeting, with the videotron lit', 'A round flower arch on the rooftop garden', 'The long table in the boardroom'], TOPIC = ['Meeting', 'Wedding', 'Boardroom'];
export default function Events({ ask }) {
  const root = useRef(null), fn = useRef({}), [i, setI] = useState(0), [base, setBase] = useState(0);
  useGSAP((_, safe) => {
    const q = gsap.utils.selector(root); let tl;
    fn.current.show = safe(async (n) => {
      tl?.kill(); if (still()) return setBase(n);
      const rows = q('.led-row'), im = new Image(); im.src = pick(EVENTS[n].img); await im.decode().catch(() => {});
      rows.forEach((r) => { r.firstChild.style.backgroundImage = `url(${im.src})`; });
      tl = gsap.timeline().set(rows, { opacity: 0 }).set(q('.led-rows'), { autoAlpha: 1 })
        .to(q('.led-off'), { opacity: 1, duration: 0.22, ease: 'power2.in' })
        .to(rows, { opacity: 1, duration: 0.14, ease: 'none', stagger: { each: 0.045, from: ['start', 'end', 'center'][n] } })
        .fromTo(q('.led-dots'), { opacity: 1 }, { opacity: 0.1, duration: 0.8, ease: 'power2.out' }, '-=0.3')
        .call(() => setBase(n)).set(q('.led-off'), { opacity: 0 }, '+=0.2').set(q('.led-rows'), { autoAlpha: 0 });
    });
  }, { scope: root });
  useEntrance(root, () => fn.current.show?.(0));
  const e = EVENTS[i];
  return (<section id="events" className="events fit" ref={root}>
    <div className="text">
      <h2 data-in="">Put your event on the big screen</h2>
      <Tabs items={ids} value={e.id} label="Type of event" panel="event-panel" onPick={(t) => { const n = ids.indexOf(t); if (n !== i) { setI(n); fn.current.show(n); } }} />
      <div id="event-panel" role="tabpanel" aria-label={e.id} data-in=""><p className="fact">{e.price}</p><p className="para">{e.text}</p></div>
      <div className="row" data-in=""><button className="btn" onClick={() => ask({ topic: TOPIC[i] })}>Plan this event</button>
        <Sheet label="Halls and prices" title="Halls and meeting prices">
          <div className="scroll" tabIndex={0} role="region" aria-label="Hall capacities"><table><caption>Guests each hall holds</caption><thead><tr>{['Hall', 'm²', 'Round tables', 'Cocktail', 'U-shape', 'Theatre'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{HALLS.map((r) => <tr key={r[0]}>{r.map((c, k) => (k ? <td key={k}>{c}</td> : <th key={k} scope="row">{c}</th>))}</tr>)}</tbody></table></div>
          <dl className="prices">{PACKS.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b.startsWith('from') ? `From IDR ${b.slice(5)}` : `IDR ${b}`}</dd></div>)}</dl><p>Prices are per person.</p></Sheet>
        <Sheet label="Prewedding" title="Prewedding photography"><p>The hotel works with Global Wedding on photos and films for prewedding shoots, proposals, engagements, honeymoons, maternity and family portraits.</p><button className="btn" data-close="" onClick={() => ask({ topic: 'Prewedding photos' })}>Ask for the price list</button></Sheet></div>
    </div>
    <div className="wall"><div className="led"><Pic src={EVENTS[base].img} alt={ALT[base]} />
      <div className="led-off" /><div className="led-rows" aria-hidden="true">{Array.from({ length: ROWS }, (_, k) => <div className="led-row" key={k} style={{ top: `${(k * 100) / ROWS}%`, height: `${100 / ROWS}%` }}><i style={{ height: `${ROWS * 100}%`, top: `${-k * 100}%` }} /></div>)}</div><div className="led-dots" /></div>
      <div className="floorlight" aria-hidden="true"><Pic src={EVENTS[base].img} alt="" /></div></div>
  </section>);
}
