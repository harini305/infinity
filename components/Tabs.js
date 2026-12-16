'use client';
// Tab row with arrow-key support.
export default function Tabs({ items, value, onPick, label, panel }) {
  const key = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const n = (items.indexOf(value) + d + items.length) % items.length;
    onPick(items[n]); e.currentTarget.children[n].focus();
  };
  return (<div className="tabs" role="tablist" aria-label={label} onKeyDown={key}>
    {items.map((t) => <button key={t} role="tab" aria-controls={panel} aria-selected={t === value} tabIndex={t === value ? 0 : -1} onClick={() => onPick(t)}>{t}</button>)}</div>);
}
