'use client';
import { useState, useEffect, useMemo } from 'react';
import type { User as UserType } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Gift, Loader2 } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { claimDailyReward } from '@/lib/actions';

export function DailyRewardCard({ user, onClaim }: { user: UserType, onClaim: () => void }) {
    const { toast } = useToast();
    const firestore = useFirestore();
    const [isClaiming, setIsClaiming] = useState(false);
    const [timeLeft, setTimeLeft] = useState('');

    const canClaim = useMemo(() => {
        if (!user.lastRewardClaimedAt) {
            return true;
        }
        const lastClaimedTime = new Date(user.lastRewardClaimedAt).getTime();
        const twentyFourHours = 24 * 60 * 60 * 1000;
        return Date.now() - lastClaimedTime > twentyFourHours;
    }, [user.lastRewardClaimedAt]);

    useEffect(() => {
        if (canClaim || !user.lastRewardClaimedAt) {
            setTimeLeft('');
            return;
        }

        const intervalId = setInterval(() => {
            const lastClaimedTime = new Date(user.lastRewardClaimedAt!).getTime();
            const twentyFourHours = 24 * 60 * 60 * 1000;
            const nextClaimTime = lastClaimedTime + twentyFourHours;
            const now = Date.now();
            const remaining = nextClaimTime - now;

            if (remaining <= 0) {
                setTimeLeft('');
                clearInterval(intervalId);
            } else {
                const hours = Math.floor(remaining / (1000 * 60 * 60));
                const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((remaining % (1000 * 60)) / 1000);
                setTimeLeft(`${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`);
            }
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
            toast({ title: '🎉 تم بنجاح!', description: 'تمت إضافة 1$ إلى رصيد إعلاناتك!' });
            onClaim();
        } catch (error: any) {
            toast({ variant: 'destructive', title: 'خطأ', description: error.message });
        } finally {
            setIsClaiming(false);
        }
    };

    return (
        <Card className="bg-gradient-to-br from-secondary/30 to-background">
            <CardHeader>
                <CardTitle className="flex items-center justify-between font-headline">
                    <span>المكافأة الكونية اليومية</span>
                    <Gift className="text-primary"/>
                </CardTitle>
                <CardDescription>
                    اطلب مكافأتك اليومية واحصل على 1$ رصيد إعلانات مجاني!
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button className="w-full text-lg" onClick={handleClaim} disabled={!canClaim || isClaiming}>
                    {isClaiming ? <Loader2 className="animate-spin" /> : canClaim ? 'اطلب مكافأتك الآن!' : `عد بعد: ${timeLeft}`}
                </Button>
            </CardContent>
        </Card>
    );
}
