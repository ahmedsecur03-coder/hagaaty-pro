'use client';

import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Trophy, Rocket, Shield, Star, Sparkles, Diamond, ShoppingCart, Users, DollarSign } from "lucide-react";
import { cn } from '@/lib/utils';
import { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { Order } from '@/lib/types';


export function AchievementsCard({ userId, totalSpent, rank, referralsCount }: { userId: string, totalSpent: number, rank: string, referralsCount?: number }) {
    const firestore = useFirestore();

    const ordersQuery = useMemo(
      () => (firestore ? query(collection(firestore, `users/${userId}/orders`), orderBy('orderDate', 'desc'), limit(50)) : null),
      [firestore, userId]
    );
    const { data: recentOrders } = useCollection<Order>(ordersQuery);


    const achievements = useMemo(() => [
        { icon: Rocket, title: "المنطلق الصاروخي", description: "أكمل طلبك الأول بنجاح.", completed: (recentOrders?.length || 0) > 0 },
        { icon: Shield, title: "المستخدم الموثوق", description: "أكمل 10 طلبات.", completed: (recentOrders?.length || 0) >= 10 },
        { icon: ShoppingCart, title: "سيد الطلبات", description: "أكمل 50 طلبًا.", completed: (recentOrders?.length || 0) >= 50 },
        { icon: Star, title: "النجم الصاعد", description: "أنفق ما مجموعه 100 دولار.", completed: totalSpent >= 100 },
        { icon: DollarSign, title: "ملك الإنفاق", description: "أنفق ما مجموعه 1000 دولار.", completed: totalSpent >= 1000 },
        { icon: Sparkles, title: "العميل المميز", description: "وصل إلى رتبة سيد المجرة.", completed: rank === 'سيد المجرة' },
        { icon: Diamond, title: "الأسطورة الكونية", description: "وصل إلى رتبة سيد كوني.", completed: rank === 'سيد كوني' },
        { icon: Users, title: "المسوق الشبكي", description: "قم بدعوة 5 مستخدمين جدد.", completed: (referralsCount || 0) >= 5 },
    ], [recentOrders, totalSpent, rank, referralsCount]);
    
    const completedCount = achievements.filter(a => a.completed).length;

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center justify-between font-headline">
                    <span>الإنجازات الكونية</span>
                    <Trophy className="text-primary"/>
                </CardTitle>
                 <CardDescription>أكملت {completedCount} من {achievements.length} إنجازات</CardDescription>
            </CardHeader>
            <CardContent className='grid grid-cols-4 gap-4'>
                 {achievements.map((ach, i) => (
                    <TooltipProvider key={i} delayDuration={0}>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <div className={cn(
                                    'flex flex-col items-center justify-center gap-1 p-2 rounded-lg aspect-square border-2 transition-all',
                                    ach.completed ? 'border-primary/50 bg-primary/20 text-primary' : 'border-transparent bg-muted text-muted-foreground'
                                )}>
                                    <ach.icon className="h-6 w-6" />
                                </div>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                                <p className="font-semibold">{ach.title}</p>
                                <p className="text-xs text-muted-foreground">{ach.description}</p>
                            </TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                ))}
            </CardContent>
        </Card>
    );
}
