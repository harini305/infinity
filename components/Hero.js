'use client';
import { useState } from 'react';
import LiveBackground from './LiveBackground';
import Pic from './Pic';
import Rise from './Rise';
import { signal } from '@/lib/motion';
// Order matches PHOTOS in lib/bg/loop.js.
const S = [['h1', 'The rooftop infinity pool at sunset'], ['h3', 'Two guests sharing a floating breakfast'], ['h4', 'The living room of the Suite'], ['h2', 'A guest sitting at the edge of the pool at dusk'], ['i3', 'A massage at Infinity Spa'], ['i1', 'The bar at 8trium Cafe']];
export default function Hero() {
  const [n, setN] = useState(0);
  // Keys and screen readers turn the loop from here; without WebGL or with reduced motion the photo simply changes.
  const turn = (by) => { signal({ kind: 'turn', by }); setN((n + by + S.length) % S.length); };
  const key = (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); turn(d); } };
  return (<section id="home" className="hero has-live">
    <LiveBackground kind="silk" delay={500} />
    <div className="hero-copy" data-copy="">
      <h1><Rise text="Infinite home for infinite pleasure" from={120} step={90} /></h1>
      <p><Rise text="A 4-star hotel in Jimbaran, near Nusa Dua, with an infinity pool on the roof." from={520} step={28} /></p>
      <div className="row hero-cta"><a className="btn" href="#book">Book your stay</a><a className="btn ghost" href="#rooms">See the rooms</a></div>
    </div>
    <div className="loop">
      <Pic className="loop-still" src={`/img/${S[n][0]}.webp`} alt={S[n][1]} loading="eager" fetchPriority="high" draggable="false" />
      <LiveBackground kind="loop" delay={120} />
      <button className="loop-next" onClick={() => turn(1)} onKeyDown={key} aria-label="Turn the photo loop, or use the left and right arrow keys" />
    </div>
  </section>);
}
