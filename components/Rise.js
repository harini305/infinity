// Each word rises out of its own line. A new key on the parent plays it again.
export default function Rise({ text, from = 0, step = 22 }) {
  return text.split(' ').map((w, k) => <span key={k}><span className="rise"><i style={{ animationDelay: `${from + k * step}ms` }}>{w}</i></span>{' '}</span>);
}
