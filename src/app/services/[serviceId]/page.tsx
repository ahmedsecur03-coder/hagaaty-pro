'use client';

import { doc } from 'firebase/firestore';
import type { Service } from '@/lib/types';
import { useParams, notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, Zap, Clock, TrendingDown, ShieldCheck, Repeat, Percent, Hourglass, BarChart, ChevronLeft } from 'lucide-react';
import PublicLayout from '@/app/public-layout';
import { Badge } from '@/components/ui/badge';
import React, { useMemo } from 'react';
import { PLATFORM_ICONS } from '@/lib/icon-data';
import { Separator } from '@/components/ui/separator';
import { useDoc, useFirestore } from '@/firebase';
import { Skeleton } from '@/components/ui/skeleton';

const DetailItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | number | boolean | undefined | null }) => {
    if (value === undefined || value === null || value === '') return null;
    
    let displayValue: React.ReactNode = value.toString();
    if (typeof value === 'boolean') {
        displayValue = value ? <Badge variant="default" className="bg-green-500 hover:bg-green-600">نعم</Badge> : <Badge variant="destructive">لا</Badge>;
    } else if (label === 'السعر لكل 1000') {
         displayValue = <span className="font-mono text-primary">${Number(value).toFixed(4)}</span>
    }

    return (
        <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
                <div className="bg-muted p-1.5 rounded-md">
                     <Icon className="w-4 h-4" />
                </div>
                <span>{label}</span>
            </div>
            <span className="font-semibold">{displayValue}</span>
        </div>
    )
}

function ServiceDetailsSkeleton() {
    return (
        <Card className="overflow-hidden">
            <CardHeader className="bg-muted/50 p-6">
                <div className="flex flex-col md:flex-row items-start gap-4">
                    <Skeleton className="w-16 h-16 rounded-lg"/>
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-8 w-3/4"/>
                        <Skeleton className="h-5 w-1/4"/>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="pt-6 grid md:grid-cols-2 gap-x-8 gap-y-4">
                <div className="space-y-4">
                    <Skeleton className="h-6 w-1/3 mb-4"/>
                    {Array.from({length: 5}).map((_, i) => <Skeleton key={i} className="h-7 w-full"/>)}
                </div>
                <div className="space-y-4">
                     <Skeleton className="h-6 w-1/3 mb-4"/>
                    {Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-7 w-full"/>)}
                </div>
                <div className="md:col-span-2 space-y-2 pt-4">
                     <Skeleton className="h-6 w-1/4 mb-2"/>
                     <Skeleton className="h-20 w-full"/>
                </div>
            </CardContent>
            <CardFooter className="bg-muted/50 p-6">
                <Skeleton className="h-12 w-full"/>
            </CardFooter>
        </Card>
    )
}

export default function ServiceDetailsPage() {
    const params = useParams();
    const serviceId = params.serviceId as string;
    const firestore = useFirestore();

    const serviceDocRef = useMemo(
      () => (firestore && serviceId ? doc(firestore, 'services', serviceId) : null),
      [firestore, serviceId]
    );

    const { data: service, isLoading } = useDoc<Service>(serviceDocRef);

    if (isLoading) {
        return (
             <PublicLayout>
                <div className="max-w-4xl mx-auto pb-12">
                     <Button variant="ghost" size="sm" asChild className="mb-4">
                      <Link href="/services">
                        <ArrowRight className="h-4 w-4 ml-2" />
                        العودة إلى كل الخدمات
                      </Link>
                    </Button>
                    <ServiceDetailsSkeleton />
                </div>
             </PublicLayout>
        );
    }
    
    if (!service) {
        notFound();
    }

    const PlatformIcon = PLATFORM_ICONS[service.platform as keyof typeof PLATFORM_ICONS] || PLATFORM_ICONS.Default;
    const prefillUrl = `/dashboard?serviceId=${service.id}`;

    
    return (
        <PublicLayout>
            <div className="max-w-4xl mx-auto pb-12">
                <Button variant="ghost" size="sm" asChild className="mb-4">
                  <Link href="/services">
                    <ArrowRight className="h-4 w-4 ml-2" />
                    العودة إلى كل الخدمات
                  </Link>
                </Button>
                <Card className="overflow-hidden">
                    <CardHeader className="bg-muted/50 p-6">
                        <div className="flex flex-col md:flex-row items-start gap-4">
                             <div className="bg-background rounded-lg p-3 border">
                                <PlatformIcon className="w-8 h-8 text-primary" />
                             </div>
                             <div className="flex-1">
                                <CardTitle className="font-headline text-3xl">{service.category}</CardTitle>
                                <CardDescription className="text-base">{service.platform}</CardDescription>
                             </div>
                        </div>
                    </CardHeader>
                    <CardContent className="pt-6 grid md:grid-cols-2 gap-x-8 gap-y-4">
                       <div className="space-y-4">
                           <h3 className="font-bold text-lg">تفاصيل الخدمة</h3>
                           <DetailItem icon={Percent} label="السعر لكل 1000" value={service.price} />
                           <Separator />
                           <DetailItem icon={BarChart} label="الكمية (أدنى/أقصى)" value={`${service.min.toLocaleString()} / ${service.max.toLocaleString()}`} />
                           <Separator />
                           <DetailItem icon={Zap} label="سرعة التنفيذ" value={service.speed} />
                           <Separator />
                           <DetailItem icon={Hourglass} label="وقت البدء التقريبي" value={service.startTime} />
                           <Separator />
                           <DetailItem icon={Clock} label="متوسط وقت الإكمال" value={service.avgTime} />
                        </div>
                         <div className="space-y-4">
                             <h3 className="font-bold text-lg">الضمان والجودة</h3>
                             <DetailItem icon={ShieldCheck} label="ضمان" value={service.guarantee} />
                             <Separator />
                             <DetailItem icon={Repeat} label="إعادة تعبئة (Refill)" value={service.refill} />
                             <Separator />
                              <DetailItem icon={TrendingDown} label="معدل النقصان" value={service.dropRate} />
                         </div>

                         <div className="md:col-span-2 pt-4">
                             <h3 className="font-bold text-lg mb-2">وصف الخدمة</h3>
                             <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-wrap">{service.description || "لا يوجد وصف لهذه الخدمة."}</p>
                         </div>

                    </CardContent>
                    <CardFooter className="bg-muted/50 p-6">
                        <Button asChild size="lg" className="w-full text-lg">
                            <Link href={prefillUrl}>
                                اطلب هذه الخدمة الآن
                                <ChevronLeft className="mr-2 h-5 w-5"/>
                            </Link>
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        </PublicLayout>
    );
}
