'use client';

import Link from 'next/link';
import Header from './header';

function Footer() {
  return (
    <footer className="bg-background/95 border-t border-border z-40 backdrop-blur-sm">
      <div className="container mx-auto py-6 px-4 md:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm text-muted-foreground">&copy; 2026 حاجاتي. جميع الحقوق محفوظة.</p>
        <nav className="flex flex-wrap gap-4 sm:gap-6">
          <a href="https://hagaaty.pro" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            حسابات الوكالات الإعلانية
          </a>
          <Link href="/terms-of-service" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            شروط الخدمة
          </Link>
          <Link href="/privacy-policy" className="text-sm text-muted-foreground hover:text-primary transition-colors">
            سياسة الخصوصية
          </Link>
        </nav>
      </div>
    </footer>
  );
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 z-10">
        <div className="container mx-auto px-4 md:px-6 py-8">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}
