import type { Metadata } from 'next';
import { Fraunces, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const fraunces = Fraunces({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
  weight: ['500', '600', '700'],
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
  weight: ['400', '500', '600'],
});

export const metadata: Metadata = {
  title: 'JejakCuaca — Persiapan Pendakian Gunung & Holiday Score Berbasis Cuaca',
  description:
    'Rencanakan pendakian gunung Indonesia dengan ramalan cuaca berbasis elevasi puncak & camp, Holiday Score otomatis, Weekend Finder 2 minggu, kalender libur nasional, dan Smart Gear Checklist.',
  keywords: [
    'cuaca gunung indonesia',
    'persiapan pendakian',
    'holiday score',
    'weekend finder',
    'packing list pendakian',
    'ramalan cuaca prau merbabu rinjani',
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fraunces.variable} ${jakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
