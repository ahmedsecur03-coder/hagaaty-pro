'use client';

import { Card, CardHeader, CardDescription, CardTitle, CardContent } from '@/components/ui/card';
import type { User } from '@/lib/types';
import { getRankForSpend } from '@/lib/logic';
import { RANKS } from '@/lib/service-constants';
import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';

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
    
    const currentRankIndex = RANKS.findIndex(r => r.name === rank.name);
    const nextRank = currentRankIndex < RANKS.length - 1 ? RANKS[currentRankIndex + 1] : null;

    const progressToNextRank = nextRank 
        ? Math.min(((userData.totalSpent - rank.spend) / (nextRank.spend - rank.spend)) * 100, 100)
        : 100;
    
    return (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
                <CardHeader className="pb-2">
                    <CardDescription>الرصيد الأساسي</CardDescription>
                    <CardTitle className="text-3xl">${(userData?.balance ?? 0).toFixed(2)}</CardTitle>
                </CardHeader>
            </Card>
            <Card>
                <CardHeader className="pb-2">
                    <CardDescription>الرصيد الإعلاني</CardDescription>
                    <CardTitle className="text-3xl">${(userData?.adBalance ?? 0).toFixed(2)}</CardTitle>
                </CardHeader>
            </Card>
            <Card>
                <CardHeader className="pb-2">
                    <CardDescription>إجمالي الإنفاق</CardDescription>
                    <CardTitle className="text-3xl">${(userData?.totalSpent ?? 0).toFixed(2)}</CardTitle>
                </CardHeader>
            </Card>
            <Card>
                 <CardHeader className="pb-2">
                    <CardDescription>رتبتك الكونية (خصم {rank.discount}%)</CardDescription>
                    <CardTitle className="text-xl text-primary">{rank.name}</CardTitle>
                </CardHeader>
                <CardContent>
                    {nextRank ? (
                        <>
                            <Progress value={progressToNextRank} className="h-2" />
                            <p className="text-xs text-muted-foreground mt-2">
                                أنفق ${Math.max(0, nextRank.spend - userData.totalSpent).toFixed(0)} للوصول إلى {nextRank.name}
                            </p>
                        </>
                    ) : (
                         <p className="text-xs text-muted-foreground">لقد وصلت لأعلى رتبة!</p>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
