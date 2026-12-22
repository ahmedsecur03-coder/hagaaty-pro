'use client';

import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { collection, doc } from 'firebase/firestore';
import type { Service, User as UserType } from '@/lib/types';
import { QuickOrderForm } from '@/app/dashboard/_components/quick-order-form';
import { DealOfTheDay } from '@/app/dashboard/_components/deal-of-the-day';
import { DailyRewardCard } from '@/app/dashboard/_components/daily-reward-card';
import { AchievementsCard } from '@/app/dashboard/_components/achievements-card';
import { RecentOrdersCard } from '@/app/dashboard/_components/recent-orders-card';
import { StatCards } from '@/app/dashboard/_components/stat-cards';
import { useMemo, useEffect, useState, Suspense } from 'react';
import { getDealOfTheDay } from '@/lib/intelligence-engine';
import { DashboardSkeleton } from './_components/dashboard-skeleton';
import React from 'react';
import { useSearchParams } from 'next/navigation';
import { ShieldCheck, ExternalLink, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

function AgencyPromoCard() {
  return (
    <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 text-white shadow-[0_8px_24px_rgba(124,58,237,0.22)]">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur flex items-center justify-center">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white/20 backdrop-blur">
          hagaaty.pro
        </span>
      </div>
      <h3 className="text-base font-bold leading-snug mb-1.5">
        حسابات إعلانية أجنسي موثقة
      </h3>
      <p className="text-xs text-white/85 leading-relaxed mb-4">
        Meta BM و Google Premier و TikTok BC و Snapchat — اشتراك 40$/سنة وعمولة شحن ثابتة 5% مع حماية رصيد 100% واستبدال في نفس اليوم.
      </p>
      <div className="flex flex-col gap-2">
        <Button asChild className="w-full rounded-xl bg-white text-violet-700 hover:bg-white/90 font-semibold h-10">
          <a href="https://hagaaty.pro" target="_blank" rel="noopener">
            افتح حساب أجنسي الآن
            <ExternalLink className="w-4 h-4 mr-2" />
          </a>
        </Button>
        <Button asChild variant="ghost" className="w-full rounded-xl text-white hover:bg-white/10 h-9 text-xs">
          <Link href="/agency-accounts">
            عرض التفاصيل
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function DashboardPageContent() {
  const { user: authUser, isUserLoading: isAuthLoading } = useUser();
  const firestore = useFirestore();
  const searchParams = useSearchParams();

  const [dealOfTheDayId, setDealOfTheDayId] = useState<string | null>(null);
  const [prefilledServiceId, setPrefilledServiceId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const serviceIdFromParams = searchParams.get('serviceId');
    if (serviceIdFromParams) {
      setPrefilledServiceId(serviceIdFromParams);
    }
  }, [searchParams]);

  const userDocRef = useMemo(
    () => (firestore && authUser ? doc(firestore, 'users', authUser.uid) : null),
    [firestore, authUser]
  );
  const { data: userData, isLoading: isUserLoading, forceDocUpdate } = useDoc<UserType>(userDocRef);

  const servicesQuery = useMemo(() => (firestore ? collection(firestore, 'services') : null), [firestore]);
  const { data: allServices, isLoading: servicesLoading } = useCollection<Service>(servicesQuery);

  useEffect(() => {
    async function fetchDeal() {
      if (allServices && allServices.length > 0) {
        const dealId = await getDealOfTheDay(allServices);
        setDealOfTheDayId(dealId);
      }
    }
    fetchDeal();
  }, [allServices]);

  const handleOrderDeal = (serviceId: string) => {
    setPrefilledServiceId(serviceId);
    const quickOrderForm = document.getElementById('quick-order-form');
    if (quickOrderForm) {
      quickOrderForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const welcomeSubMessage = useMemo(() => {
    if (!userData) return 'اختر منصتك وابدأ طلبك خلال ثوانٍ.';
    if (userData.totalSpent === 0) {
      return 'أهلاً بك في حاجاتي SMM — ابدأ أول طلب لك خلال ثوانٍ.';
    }
    if (userData.rank === 'سيد كوني') {
      return 'أنت في أعلى رتبة خصم — استمتع بأفضل الأسعار على جميع الخدمات.';
    }
    return 'تابع رصيدك وطلباتك وارتقِ برتبتك للحصول على خصومات أعلى.';
  }, [userData]);

  const isLoading = isAuthLoading || isUserLoading || servicesLoading;

  if (isLoading || !userData || !authUser) {
    return <DashboardSkeleton />;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8 pt-2">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            أهلاً بك، {userData?.name || 'مستخدم حاجاتي'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{welcomeSubMessage}</p>
        </div>
        <Button asChild variant="outline" className="rounded-full bg-white border-black/[0.08] hover:border-primary/40 shadow-sm w-fit">
          <a href="https://hagaaty.pro" target="_blank" rel="noopener">
            <ShieldCheck className="w-4 h-4 ml-2 text-primary" />
            حسابات إعلانية أجنسي
          </a>
        </Button>
      </div>

      {userData && <StatCards userData={userData} />}

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2 min-w-0">
          <div id="quick-order-form">
            {authUser && (
              <QuickOrderForm
                user={authUser}
                onOrderSuccess={forceDocUpdate}
                prefilledServiceId={prefilledServiceId}
              />
            )}
          </div>
          <RecentOrdersCard userId={authUser.uid} />
        </div>

        <div className="space-y-5 min-w-0">
          <AgencyPromoCard />
          {userData && <DailyRewardCard user={userData} onClaim={forceDocUpdate} />}
          {dealOfTheDayId && <DealOfTheDay serviceId={dealOfTheDayId} onOrderNow={handleOrderDeal} />}
          {userData && (
            <AchievementsCard
              userId={authUser.uid}
              totalSpent={userData.totalSpent}
              rank={userData.rank}
              referralsCount={userData.referralsCount}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardPageContent />
    </Suspense>
  );
}
