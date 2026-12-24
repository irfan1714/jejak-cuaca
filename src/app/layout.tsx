import type { Metadata, Viewport } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f4f5f2',
};

export const metadata: Metadata = {
  title: 'JejakCuaca — Persiapan Pendakian Gunung & Camp Pantai Berbasis Cuaca',
  description:
    'Rencanakan pendakian gunung dan camp pantai Indonesia (termasuk Pantai Menganti) dengan ramalan cuaca elevasi & gelombang laut, Holiday Score, Weekend Finder, kalender libur nasional, dan Smart Gear Checklist.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
