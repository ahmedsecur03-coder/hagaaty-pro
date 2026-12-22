'use client';

import type { User } from '@/lib/types';
import { getRankForSpend } from '@/lib/logic';
import { RANKS } from '@/lib/service-constants';
import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Wallet, Megaphone, TrendingUp, Crown } from 'lucide-react';

export function StatCards({ userData }: { userData: User }) {
  const [rank, setRank] = useState<(typeof RANKS)[number]>(RANKS[0]);

  useEffect(() => {
    const fetchRank = async () => {
      if (userData?.totalSpent !== undefined) {
        const userRank = await getRankForSpend(userData.totalSpent);
        setRank(userRank);
      }
    };
    fetchRank();
  }, [userData?.totalSpent]);

  const currentRankIndex = RANKS.findIndex((r) => r.name === rank.name);
  const nextRank = currentRankIndex < RANKS.length - 1 ? RANKS[currentRankIndex + 1] : null;

  const progressToNextRank = nextRank
    ? Math.min(
        Math.max(((userData.totalSpent - rank.spend) / (nextRank.spend - rank.spend)) * 100, 0),
        100
      )
    : 100;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div className="apple-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">الرصيد الأساسي</span>
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
          ${(userData?.balance ?? 0).toFixed(2)}
        </p>
      </div>

      <div className="apple-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">الرصيد الإعلاني</span>
          <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <Megaphone className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
          ${(userData?.adBalance ?? 0).toFixed(2)}
        </p>
      </div>

      <div className="apple-card p-5 flex flex-col justify-between gap-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">إجمالي الإنفاق</span>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
        </div>
        <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
          ${(userData?.totalSpent ?? 0).toFixed(2)}
        </p>
      </div>

      <div className="apple-card p-5 flex flex-col justify-between gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">
            رتبتك (خصم {rank.discount}%)
          </span>
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
            <Crown className="w-4 h-4" />
          </div>
        </div>
        <p className="text-lg font-bold text-primary leading-tight">{rank.name}</p>
        {nextRank ? (
          <div className="space-y-1.5">
            <Progress value={progressToNextRank} className="h-1.5 bg-muted" />
            <p className="text-[11px] text-muted-foreground tabular-nums">
              متبقي ${Math.max(0, nextRank.spend - userData.totalSpent).toFixed(0)} للوصول إلى{' '}
              {nextRank.name}
            </p>
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground">أعلى رتبة متاحة</p>
        )}
      </div>
    </div>
  );
}
