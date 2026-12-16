// Large photo with a smaller copy for phones. Canvas code uses pick() so both ask for the same file.
const PHONE = '(max-width: 699px)';
const small = (src) => src.replace('.webp', '-s.webp');
export const pick = (src) => (matchMedia(PHONE).matches ? small(src) : src);
export default function Pic({ src, alt, ...rest }) {
  return (<picture><source media={PHONE} srcSet={small(src)} /><img src={src} alt={alt} loading="lazy" {...rest} /></picture>);
}
