import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { Tajawal } from 'next/font/google';
import { cn } from '@/lib/utils';
import React from 'react';
import { AppClientProvider } from '@/components/AppClientProvider';

const fontSans = Tajawal({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://smm.hagaaty.pro'),
  title: 'Hagaaty SMM - منصة حاجاتي للخدمات الرقمية والسوشيال ميديا',
  description: 'منصة حاجاتي هي مركزك المتكامل للخدمات الرقمية. نقدم خدمات SMM لجميع المنصات، إدارة حملات إعلانية، نظام إحالة، والمزيد لنمو أعمالك.',
  keywords: ['SMM', 'تسويق رقمي', 'حملات إعلانية', 'زيادة متابعين', 'خدمات رقمية', 'فيسبوك', 'انستغرام', 'تيك توك', 'حاجاتي', 'Hagaaty'],
  manifest: '/manifest.json',
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'ar_EG',
    url: 'https://smm.hagaaty.pro',
    siteName: 'Hagaaty SMM',
    title: 'Hagaaty SMM - منصة حاجاتي للخدمات الرقمية',
    description: 'منصة حاجاتي للخدمات الرقمية وخدمات السوشيال ميديا لجميع المنصات.',
  },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  colorScheme: 'light',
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
      </head>
      <body className={cn('font-sans antialiased bg-background text-foreground', fontSans.variable)}>
        <AppClientProvider>
          {children}
          <Toaster />
        </AppClientProvider>
      </body>
    </html>
  );
}
