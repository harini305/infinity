'use client';
import { useRef } from 'react';
export default function Sheet({ label, title, children }) {
  const d = useRef(null);
  return (<><button className="link" onClick={() => d.current.showModal()}>{label}</button>
    <dialog ref={d} className="sheet" aria-label={title} onClick={(e) => (e.target === d.current || e.target.closest('[data-close]')) && d.current.close()}>
      <div className="sheet-in"><div className="sheet-top"><h3>{title}</h3><button className="btn small dark" data-close="">Close</button></div>{children}</div></dialog></>);
}
