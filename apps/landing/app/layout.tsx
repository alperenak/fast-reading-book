import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { AnalyticsProvider } from '../components/AnalyticsProvider';
import { CookieConsent } from '../components/CookieConsent';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  metadataBase: new URL('https://fastread.app'),
  title: {
    default: 'FastRead - Hızlı Okuma Uygulaması',
    template: '%s | FastRead',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  description:
    'RSVP teknolojisi ile okuma hızınızı 2-3 katına çıkarın. PDF, EPUB ve TXT dosyalarınızı yükleyin, kişiselleştirilmiş hızda okuyun.',
  keywords: [
    'hızlı okuma',
    'RSVP',
    'okuma hızı',
    'speed reading',
    'FastRead',
    'PDF okuyucu',
    'kitap okuma',
    'hızlı okuma uygulaması',
    'EPUB okuyucu',
  ],
  authors: [{ name: 'FastRead' }],
  creator: 'FastRead',
  publisher: 'FastRead',
  openGraph: {
    title: 'FastRead - Hızlı Okuma Uygulaması',
    description:
      'RSVP teknolojisi ile okuma hızınızı 2-3 katına çıkarın. PDF, EPUB ve TXT desteği.',
    url: 'https://fastread.app',
    siteName: 'FastRead',
    locale: 'tr_TR',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'FastRead - Hızlı Okuma Uygulaması',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FastRead - Hızlı Okuma Uygulaması',
    description:
      'RSVP teknolojisi ile okuma hızınızı 2-3 katına çıkarın.',
    images: ['/og-image.png'],
  },
  alternates: {
    canonical: 'https://fastread.app',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'FastRead',
  description:
    'RSVP teknolojisi ile okuma hızınızı 2-3 katına çıkarın. PDF, EPUB ve TXT dosyalarınızı yükleyin.',
  applicationCategory: 'EducationApplication',
  operatingSystem: 'iOS, Android',
  offers: [
    {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'TRY',
      name: 'Ücretsiz',
    },
    {
      '@type': 'Offer',
      price: '49.99',
      priceCurrency: 'TRY',
      name: 'Pro Aylık',
      billingPeriod: 'P1M',
    },
    {
      '@type': 'Offer',
      price: '349.99',
      priceCurrency: 'TRY',
      name: 'Pro Yıllık',
      billingPeriod: 'P1Y',
    },
  ],
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.8',
    ratingCount: '120',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={inter.className}>
        <AnalyticsProvider />
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
