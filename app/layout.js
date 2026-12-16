import './globals.css';
export const metadata = {
  metadataBase: new URL('https://infinity8bali.vercel.app'),
  title: 'Infinity8 Bali, 4-star hotel in Jimbaran near Nusa Dua',
  description: 'A 4-star hotel in Jimbaran, near Nusa Dua, with a rooftop infinity pool, three places to eat, a spa, a gym and a 608 square metre event hall.',
  openGraph: { title: 'Infinity8 Bali', description: 'Infinite home for infinite pleasure', images: ['/img/i4.webp'] },
};
export const viewport = { themeColor: '#141E46' };
export default function Layout({ children }) {
  return (<html lang="en"><head>
    <link rel="preload" href="/fonts/montserrat-latin-600-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
    <link rel="preload" href="/fonts/spectral-latin-400-normal.woff2" as="font" type="font/woff2" crossOrigin="" />
  </head><body>{children}</body></html>);
}
