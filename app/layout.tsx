import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/site-header';

export const metadata: Metadata = {
  title: 'LOKET STORE — Temukan Event & Beli Tiket',
  description: 'Jelajahi konser, festival, pameran, olahraga, dan event menarik. Pesan tiket online dengan mudah di LOKET STORE.',
  icons: { icon: '/logo.svg' },
  referrer: 'no-referrer',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body><SiteHeader />{children}</body></html>;
}
