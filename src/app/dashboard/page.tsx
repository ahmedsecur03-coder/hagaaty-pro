
'use client';

import { useUser, useFirestore, useDoc, useCollection } from '@/firebase';
import { collection, doc, query } from 'firebase/firestore';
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
        if(allServices && allServices.length > 0) {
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
    if (!userData) return "انطلق واستكشف خدماتنا.";
    if (userData.totalSpent === 0) {
        return "أنت على وشك البدء في رحلة كونية مذهلة. استكشف خدماتنا الآن.";
    }
    if (userData.rank === 'سيد كوني') {
        return "لقد وصلت إلى قمة المجد الكوني. الكون كله تحت إمرتك.";
    }
    return "واصل التقدم لتصل إلى رتب جديدة وتفتح مكافآت حصرية.";
  }, [userData]);


  const isLoading = isAuthLoading || isUserLoading || servicesLoading;
  
  if (isLoading || !userData || !authUser) {
    return <DashboardSkeleton />;
  }
  
  return (
     <div className="grid flex-1 items-start gap-4 md:gap-8 lg:grid-cols-3 xl:grid-cols-3 pb-4">
      <div className="grid auto-rows-max items-start gap-4 md:gap-8 lg:col-span-2">
            <div className='mb-4'>
                <h1 className='text-3xl font-bold font-headline'>أهلاً بك، {userData?.name || 'Hagaaty'}!</h1>
                <p className='text-muted-foreground'>{welcomeSubMessage}</p>
            </div>
            
            {userData && <StatCards userData={userData} />}

            <div id="quick-order-form">
              {authUser && <QuickOrderForm user={authUser} onOrderSuccess={forceDocUpdate} prefilledServiceId={prefilledServiceId} />}
            </div>

            <RecentOrdersCard userId={authUser.uid} />
      </div>

      <div className="grid auto-rows-max items-start gap-4 md:gap-8">
         {userData && <DailyRewardCard user={userData} onClaim={forceDocUpdate} />}
         {dealOfTheDayId && <DealOfTheDay serviceId={dealOfTheDayId} onOrderNow={handleOrderDeal} />}
         {userData && <AchievementsCard userId={authUser.uid} totalSpent={userData.totalSpent} rank={userData.rank} referralsCount={userData.referralsCount} />}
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
