import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FastRead - Hızlı Okuma Uygulaması',
  description: 'RSVP teknolojisi ile okuma hızınızı artırın',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
