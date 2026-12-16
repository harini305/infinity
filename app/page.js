'use client';
import { useCallback, useEffect, useState } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Rooms from '@/components/Rooms';
import Inside from '@/components/Inside';
import Pool from '@/components/Pool';
import Nearby from '@/components/Nearby';
import Events from '@/components/Events';
import Book from '@/components/Book';
export default function Page() {
  const [plan, setPlan] = useState({ topic: 'Room stay', room: 'Superior', extras: [] });
  // Every call to action lands here: it fills in the form, then travels to it.
  const ask = useCallback((change) => {
    setPlan((p) => ({ ...p, ...change }));
    document.getElementById('book').scrollIntoView();
  }, []);
  const toggle = useCallback((id) => setPlan((p) => ({ ...p, extras: p.extras.includes(id) ? p.extras.filter((x) => x !== id) : [...p.extras, id] })), []);
  useEffect(() => { if (!location.hash) { history.scrollRestoration = 'manual'; scrollTo({ top: 0, behavior: 'instant' }); } }, []);
  return (<><Header /><main>
    <Hero /><Rooms ask={ask} /><Inside ask={ask} /><Pool extras={plan.extras} toggle={toggle} /><Nearby /><Events ask={ask} /><Book plan={plan} setPlan={setPlan} toggle={toggle} />
  </main></>);
}
