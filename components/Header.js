'use client';
import { useEffect, useState } from 'react';
import { WA } from '@/lib/data';
const NAV = [['Rooms', '#rooms'], ['Inside', '#inside'], ['Pool', '#pool'], ['Nearby', '#nearby'], ['Events', '#events']];
export default function Header() {
  const [solid, setSolid] = useState(false), [end, setEnd] = useState(false), [open, setOpen] = useState(false);
  useEffect(() => {
    const a = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: '-84px 0px 0px 0px', threshold: 0.12 });
    const b = new IntersectionObserver(([e]) => setEnd(e.isIntersecting), { rootMargin: '0px 0px -55% 0px' });
    a.observe(document.getElementById('home')); b.observe(document.getElementById('book'));
    const k = (e) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k);
    return () => { a.disconnect(); b.disconnect(); removeEventListener('keydown', k); };
  }, []);
  return (<>
    <header className={`head${solid || open ? ' solid' : ''}${end ? ' gone' : ''}`} inert={end}>
      <a href="#home" className="logo" aria-label="Infinity8 Bali, back to top"><img src="/img/logo.png" alt="Infinity8 Bali" width="301" height="340" /></a>
      <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="nav" className={open ? 'open' : ''} aria-label="Main">
        {NAV.map(([t, h]) => <a key={h} href={h} onClick={() => setOpen(false)}>{t}</a>)}
        <a href="#book" className="btn" onClick={() => setOpen(false)}>Book your stay</a>
      </nav>
    </header>
    <a className={`wa${end ? ' gone' : ''}`} inert={end} href={`https://wa.me/${WA}`} target="_blank" rel="noopener" aria-label="Chat with the hotel on WhatsApp">
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="#fff" strokeWidth="1.8"><path d="M3.2 20.800l1.300-4.500a8.800 8.800 0 1 1 3.300 3.200z" strokeLinejoin="round" /><path fill="#fff" stroke="none" d="M9.300 7.300c-.3-.6-.9-.5-1.300 0-1 1.100-.7 2.800.8 4.800 1.700 2.200 3.900 3.700 5.900 3.500 1.300-.1 2.100-1.100 1.900-2-.1-.4-1.900-1.200-2.300-1.200-.5 0-.8 1-1.200 1-.8 0-3.100-2.100-3.200-2.900 0-.4.8-.8.8-1.300 0-.3-1.100-1.500-1.400-1.900z" /></svg>
    </a>
  </>);
}
