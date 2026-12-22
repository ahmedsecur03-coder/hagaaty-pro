'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Package, ShoppingBag, Wallet, User } from 'lucide-react';

const mobileTabs = [
  { href: '/dashboard', label: 'الرئيسية', icon: LayoutDashboard, exact: true },
  { href: '/services', label: 'الخدمات', icon: Package, exact: false },
  { href: '/dashboard/orders', label: 'طلباتي', icon: ShoppingBag, exact: false },
  { href: '/dashboard/add-funds', label: 'الشحن', icon: Wallet, exact: false },
  { href: '/dashboard/profile', label: 'حسابي', icon: User, exact: false },
];

export function BottomNavBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="التنقل السفلي"
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-black/[0.06] bg-white/85 backdrop-blur-xl pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
        {mobileTabs.map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                'flex flex-col items-center justify-center gap-1 rounded-xl transition-colors',
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <div
                className={cn(
                  'w-10 h-7 rounded-full flex items-center justify-center transition-colors',
                  isActive && 'bg-primary/10'
                )}
              >
                <tab.icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.4 : 1.9} />
              </div>
              <span className={cn('text-[10px] leading-none', isActive ? 'font-bold' : 'font-medium')}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
