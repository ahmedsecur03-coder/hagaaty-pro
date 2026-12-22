'use client';

import { useMemo } from 'react';
import { Trophy, Rocket, Shield, Star, Sparkles, Diamond, ShoppingCart, Users, DollarSign } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Progress } from '@/components/ui/progress';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { Order } from '@/lib/types';

export function AchievementsCard({
  userId,
  totalSpent,
  rank,
  referralsCount,
}: {
  userId: string;
  totalSpent: number;
  rank: string;
  referralsCount?: number;
}) {
  const firestore = useFirestore();

  const ordersQuery = useMemo(
    () =>
      firestore
        ? query(collection(firestore, `users/${userId}/orders`), orderBy('orderDate', 'desc'), limit(50))
        : null,
    [firestore, userId]
  );
  const { data: recentOrders } = useCollection<Order>(ordersQuery);

  const achievements = useMemo(
    () => [
      {
        icon: Rocket,
        title: 'أول طلب',
        description: 'أكمل طلبك الأول بنجاح.',
        completed: (recentOrders?.length || 0) > 0,
        accent: 'bg-violet-500/12 text-violet-600',
      },
      {
        icon: Shield,
        title: '10 طلبات',
        description: 'أكمل 10 طلبات.',
        completed: (recentOrders?.length || 0) >= 10,
        accent: 'bg-blue-500/12 text-blue-600',
      },
      {
        icon: ShoppingCart,
        title: '50 طلباً',
        description: 'أكمل 50 طلباً.',
        completed: (recentOrders?.length || 0) >= 50,
        accent: 'bg-indigo-500/12 text-indigo-600',
      },
      {
        icon: Star,
        title: 'إنفاق $100',
        description: 'أنفق ما مجموعه 100 دولار.',
        completed: totalSpent >= 100,
        accent: 'bg-amber-500/12 text-amber-600',
      },
      {
        icon: DollarSign,
        title: 'إنفاق $1000',
        description: 'أنفق ما مجموعه 1000 دولار.',
        completed: totalSpent >= 1000,
        accent: 'bg-emerald-500/12 text-emerald-600',
      },
      {
        icon: Sparkles,
        title: 'سيد المجرة',
        description: 'وصل إلى رتبة سيد المجرة.',
        completed: rank === 'سيد المجرة',
        accent: 'bg-fuchsia-500/12 text-fuchsia-600',
      },
      {
        icon: Diamond,
        title: 'سيد كوني',
        description: 'وصل إلى رتبة سيد كوني.',
        completed: rank === 'سيد كوني',
        accent: 'bg-cyan-500/12 text-cyan-600',
      },
      {
        icon: Users,
        title: '5 دعوات',
        description: 'قم بدعوة 5 مستخدمين جدد.',
        completed: (referralsCount || 0) >= 5,
        accent: 'bg-rose-500/12 text-rose-600',
      },
    ],
    [recentOrders, totalSpent, rank, referralsCount]
  );

  const completedCount = achievements.filter((a) => a.completed).length;
  const pct = (completedCount / achievements.length) * 100;

  return (
    <div className="apple-card p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-foreground">الإنجازات</h3>
          <p className="text-xs text-muted-foreground tabular-nums">
            أكملت {completedCount} من {achievements.length}
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
          <Trophy className="w-4 h-4" />
        </div>
      </div>

      <Progress value={pct} className="h-1.5 bg-muted" />

      <div className="grid grid-cols-4 gap-2.5">
        {achievements.map((ach, i) => (
          <div
            key={i}
            title={ach.description}
            className={cn(
              'flex flex-col items-center justify-center gap-1.5 rounded-2xl p-2.5 text-center border transition-all duration-150',
              ach.completed
                ? 'bg-white border-primary/25 shadow-sm'
                : 'bg-muted/40 border-transparent opacity-70 hover:opacity-100'
            )}
          >
            <div
              className={cn(
                'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
                ach.completed ? ach.accent : 'bg-muted text-muted-foreground'
              )}
            >
              <ach.icon className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-semibold leading-tight text-foreground line-clamp-1">
              {ach.title}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
