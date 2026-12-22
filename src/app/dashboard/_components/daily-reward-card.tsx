'use client';

import { useState, useEffect, useMemo } from 'react';
import type { User as UserType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Gift, Loader2, Clock } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { claimDailyReward } from '@/lib/actions';

export function DailyRewardCard({ user, onClaim }: { user: UserType; onClaim: () => void }) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const [isClaiming, setIsClaiming] = useState(false);
  const [timeLeft, setTimeLeft] = useState('');

  const canClaim = useMemo(() => {
    if (!user.lastRewardClaimedAt) return true;
    const lastClaimedTime = new Date(user.lastRewardClaimedAt).getTime();
    return Date.now() - lastClaimedTime > 24 * 60 * 60 * 1000;
  }, [user.lastRewardClaimedAt]);

  useEffect(() => {
    if (canClaim || !user.lastRewardClaimedAt) {
      setTimeLeft('');
      return;
    }

    const updateTimer = () => {
      const nextClaimTime = new Date(user.lastRewardClaimedAt!).getTime() + 24 * 60 * 60 * 1000;
      const remaining = nextClaimTime - Date.now();
      if (remaining <= 0) {
        setTimeLeft('');
        return false;
      }
      const hours = Math.floor(remaining / (1000 * 60 * 60));
      const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
      setTimeLeft(
        `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
      );
      return true;
    };

    updateTimer();
    const intervalId = setInterval(() => {
      if (!updateTimer()) clearInterval(intervalId);
    }, 1000);
    return () => clearInterval(intervalId);
  }, [canClaim, user.lastRewardClaimedAt]);

  const handleClaim = async () => {
    if (!firestore) {
      toast({ variant: 'destructive', title: 'خطأ', description: 'خدمة قاعدة البيانات غير متاحة حاليًا.' });
      return;
    }
    setIsClaiming(true);
    try {
      await claimDailyReward(firestore, user.id);
      toast({ title: 'تم بنجاح!', description: 'تمت إضافة 1$ إلى رصيد إعلاناتك!' });
      onClaim();
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'خطأ', description: error.message });
    } finally {
      setIsClaiming(false);
    }
  };

  return (
    <div className="apple-card p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 className="text-base font-bold text-foreground">المكافأة اليومية</h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            احصل على <span className="font-semibold text-foreground">$1</span> رصيد إعلانات مجاني يومياً.
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-amber-500/12 text-amber-600 flex items-center justify-center shrink-0">
          <Gift className="w-4 h-4" />
        </div>
      </div>

      <Button
        type="button"
        className="w-full h-10 rounded-xl font-semibold tabular-nums"
        onClick={handleClaim}
        disabled={!canClaim || isClaiming}
      >
        {isClaiming ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : canClaim ? (
          'استلم المكافأة الآن'
        ) : (
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            متاح بعد {timeLeft || '...'}
          </span>
        )}
      </Button>
    </div>
  );
}
