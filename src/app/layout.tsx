import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Tajawal } from 'next/font/google';
import { cn } from '@/lib/utils';
import React from 'react';
import { AppClientProvider } from '@/components/AppClientProvider';

const fontSans = Tajawal({
  subsets: ['arabic'],
  weight: ['400', '500', '700'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://smm.hagaaty.pro'),
  title: {
    default: 'Hagaaty SMM | سيرفر خدمات سوشيال ميديا وحسابات إعلانية أجنسي — حاجاتي',
    template: '%s | Hagaaty SMM — حاجاتي',
  },
  description:
    'منصة حاجاتي Hagaaty SMM أسرع سيرفر خدمات سوشيال ميديا عربي (زيادة متابعين، مشاهدات، تفاعل لجميع المنصات) مع ربط مباشر بحسابات الإعلانات الأجنسي الموثقة من hagaaty.pro.',
  keywords: [
    'سيرفر SMM',
    'أرخص سيرفر SMM',
    'خدمات سوشيال ميديا',
    'زيادة متابعين',
    'زيادة مشاهدات تيك توك',
    'متابعين انستغرام',
    'حسابات اعلانية ايجنسي',
    'حسابات وكالات اعلانية',
    'حاجاتي',
    'Hagaaty',
    'Hagaaty SMM',
    'hagaaty.pro',
  ],
  authors: [{ name: 'Hagaaty', url: 'https://hagaaty.pro' }],
  creator: 'Hagaaty',
  publisher: 'Hagaaty',
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-snippet': -1,
      'max-image-preview': 'large',
      'max-video-preview': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: 'https://smm.hagaaty.pro',
    siteName: 'Hagaaty SMM',
    title: 'Hagaaty SMM | سيرفر خدمات سوشيال ميديا — حاجاتي',
    description:
      'مركزك المتكامل لخدمات السوشيال ميديا SMM وحسابات الإعلانات الأجنسي الموثقة من Hagaaty.pro.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Hagaaty SMM — سيرفر خدمات سوشيال ميديا وحسابات إعلانية أجنسي',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Hagaaty SMM | سيرفر خدمات سوشيال ميديا — حاجاتي',
    description:
      'خدمات SMM سريعة ومضمونة لجميع المنصات + حسابات إعلانية أجنسي من Hagaaty.pro.',
    images: ['/og-image.png'],
  },
};

export const viewport: Viewport = {
  themeColor: '#f5f5f7',
  colorScheme: 'light',
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://hagaaty.pro/#organization',
      name: 'Hagaaty',
      alternateName: 'حاجاتي',
      url: 'https://hagaaty.pro',
      logo: 'https://smm.hagaaty.pro/icons/icon-512x512.png',
      sameAs: ['https://hagaaty.pro', 'https://smm.hagaaty.pro'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://smm.hagaaty.pro/#website',
      url: 'https://smm.hagaaty.pro',
      name: 'Hagaaty SMM',
      inLanguage: 'ar',
      publisher: { '@id': 'https://hagaaty.pro/#organization' },
    },
    {
      '@type': 'Service',
      name: 'خدمات السوشيال ميديا (SMM Panel)',
      provider: { '@id': 'https://hagaaty.pro/#organization' },
      serviceType: 'Social Media Marketing Services',
      areaServed: 'Worldwide',
      url: 'https://smm.hagaaty.pro/services',
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className="light">
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className={cn('font-sans antialiased bg-background text-foreground min-h-screen', fontSans.variable)}>
        <AppClientProvider>
          {children}
          <Toaster />
        </AppClientProvider>
      </body>
    </html>
  );
}
