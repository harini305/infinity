'use client';
import { useEffect, useRef, useState } from 'react';
import Pic from './Pic';
import { WA, ROOMS, PLACES } from '@/lib/data';
import { gsap, useEntrance, useGSAP, still } from '@/lib/motion';
const TOPICS = ['Room stay', 'Meeting', 'Wedding', 'Boardroom', 'Prewedding photos', 'The Eight Club', ...PLACES.map((p) => p.name)];
const day = (s) => (s ? new Date(`${s}T12:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export default function Book({ plan, setPlan, toggle }) {
  const root = useRef(null), form = useRef(null), send = useRef(null), [err, setErr] = useState(''), [today, setToday] = useState('');
  useEffect(() => { const d = new Date(); setToday(new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)); }, []);
  const set = (k) => (e) => { setErr(''); setPlan((p) => ({ ...p, [k]: e.target.value })); };
  useEntrance(root, (tl, q) => tl.from(q('.key'), { y: -120, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0.1));
  const stay = plan.topic === 'Room stay';
  useEffect(() => { send.current = () => {
    const bad = !plan.name?.trim() ? ['name', 'Please add your name.'] : !plan.from ? ['from', stay ? 'Please choose your check-in date.' : 'Please choose a date.'] : stay && !plan.to ? ['to', 'Please choose your check-out date.'] : stay && plan.to <= plan.from ? ['to', 'Check-out needs to be after check-in.'] : null;
    if (bad) { setErr(bad[1]); form.current.elements[bad[0]].focus({ preventScroll: innerWidth > 899 }); return; }
    const m = [`Hello Infinity8 Bali, I am ${plan.name.trim()}.`, stay ? `I would like to book a ${plan.room} room from ${day(plan.from)} to ${day(plan.to)} for ${plan.guests || 2} guests.` : `I am asking about: ${plan.topic}, on ${day(plan.from)}, for ${plan.guests || 2} people.`, plan.extras.length ? `Please add: ${plan.extras.join(', ')}.` : '', 'Could you confirm availability and the price?'].filter(Boolean).join('\n');
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(m)}`, '_blank', 'noopener');
  }; });
  useGSAP((_, safe) => {
    const key = root.current.querySelector('.key'), slot = root.current.querySelector('.reader'); let g = null, y = 0;
    const down = safe((e) => { if (e.target.closest('button')) return; gsap.killTweensOf(key); gsap.set(key, { y: 0, opacity: 1 }); y = 0; g = { y: e.clientY, r: Math.max(50, slot.getBoundingClientRect().top - key.getBoundingClientRect().bottom + key.offsetHeight * 0.25) }; key.setPointerCapture(e.pointerId); });
    const move = safe((e) => { if (!g) return; y = gsap.utils.clamp(0, g.r, e.clientY - g.y); gsap.set(key, { y }); });
    const up = safe((e) => { if (!g) return; const hit = e.type === 'pointerup' && y > g.r * 0.75; g = null; if (hit) { slot.classList.add('lit'); setTimeout(() => slot.classList.remove('lit'), 1200); send.current(); } gsap.to(key, { y: 0, duration: still() ? 0 : 0.7, ease: 'power3.out', delay: hit ? 0.3 : 0 }); });
    const evs = [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]; evs.forEach(([a, b]) => key.addEventListener(a, b));
    return () => evs.forEach(([a, b]) => key.removeEventListener(a, b));
  }, { scope: root });
  return (<section id="book" className="book" ref={root}>
    <div className="book-main">
      <div className="text">
        <h2 data-in="">Pick up your key</h2>
        <p className="para" data-in="">Fill in your dates and the key card prints itself. Send it and our team replies on WhatsApp.</p>
        <form ref={form} noValidate data-in="" onSubmit={(e) => { e.preventDefault(); send.current(); }}>
          <label>Your name<input name="name" autoComplete="name" value={plan.name || ''} onChange={set('name')} /></label>
          <label>I am asking about<select name="topic" value={plan.topic} onChange={set('topic')}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>{stay ? 'Check-in' : 'Date'}<input type="date" name="from" min={today} value={plan.from || ''} onChange={set('from')} /></label>
          {stay && <label>Check-out<input type="date" name="to" min={plan.from || today} value={plan.to || ''} onChange={set('to')} /></label>}
          {stay && <label>Room<select name="room" value={plan.room} onChange={set('room')}>{ROOMS.map((r) => <option key={r.id}>{r.id}</option>)}</select></label>}
          <label>Guests<input type="number" name="guests" min="1" max="600" inputMode="numeric" value={plan.guests ?? 2} onChange={set('guests')} /></label>
          <div className="send"><button className="btn dark">Send on WhatsApp</button><p role="alert">{err}</p></div>
        </form>
        <address data-in="">Jalan By Pass Ngurah Rai No. 88A, Jimbaran, Bali 80361<br /><a href={`tel:+${WA}`}>+62 818 0301 5888</a><a href="mailto:i8bali.reservations@infinity8bali.com">i8bali.reservations@infinity8bali.com</a></address>
      </div>
      <div className="desk"><Pic className="desk-img" src="/img/i4.webp" alt="" />
        <div className="key" role="group" aria-label="Your key card"><img src="/img/logo.png" alt="" width="301" height="340" draggable="false" />
          <div className="print"><strong key={plan.name ? 'n' : 'y'}>{plan.name?.trim() || 'Your name'}</strong><span key={plan.topic + plan.room}>{stay ? `${plan.room} room` : plan.topic}</span><span key={`${plan.from}${plan.to}${stay}`}>{plan.from ? `${day(plan.from)}${stay && plan.to ? ` to ${day(plan.to)}` : ''}` : 'Your dates'}</span>
            {!!plan.extras.length && <div className="chips">{plan.extras.map((x) => <button key={x} type="button" aria-label={`Remove ${x}`} onClick={() => toggle(x)}>{x} ×</button>)}</div>}</div></div>
        <div className="reader"><i /><span>Slide the card in to send</span></div></div>
    </div>
    <footer><img src="/img/logo.png" alt="Infinity8 Bali" width="301" height="340" loading="lazy" />
      <nav aria-label="Footer">{['Rooms', 'Inside', 'Pool', 'Nearby', 'Events'].map((t) => <a key={t} href={`#${t.toLowerCase()}`}>{t}</a>)}</nav>
      <nav aria-label="Social"><a href="https://www.instagram.com/infinity8bali/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/infinity8bali" target="_blank" rel="noopener">Facebook</a><a href="https://www.youtube.com/channel/UCc5KtcHMWRsqmEw7XKwXF4Q" target="_blank" rel="noopener">YouTube</a></nav></footer>
  </section>);
}
