'use client';

import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Service } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Tag } from 'lucide-react';
import { useMemo } from 'react';

export function DealOfTheDay({ serviceId, onOrderNow }: { serviceId: string, onOrderNow: (serviceId: string) => void; }) {
    const firestore = useFirestore();

    const serviceDocRef = useMemo(
        () => (firestore && serviceId ? doc(firestore, 'services', serviceId) : null),
        [firestore, serviceId]
    );
    const { data: service, isLoading } = useDoc<Service>(serviceDocRef);

    if (isLoading) {
        return (
            <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-10 w-full" />
                </CardContent>
            </Card>
        );
    }
    
    if (!service) {
        return null; // Don't render anything if the service doesn't exist or isn't set
    }
    
    return (
        <Card className="bg-gradient-to-tr from-primary/30 to-background">
             <CardHeader>
                <CardTitle className="flex items-center justify-between font-headline">
                    <span>صفقة اليوم الكونية</span>
                    <Tag className="text-primary"/>
                </CardTitle>
                <CardDescription>
                   {service.category} - {service.platform}
                </CardDescription>
            </CardHeader>
             <CardContent className="text-center">
                 <p className="text-3xl font-bold text-foreground">${service.price.toFixed(4)}</p>
                 <p className="text-sm text-muted-foreground">/ لكل 1000</p>
                <Button className="w-full text-lg mt-4" onClick={() => onOrderNow(service.id)}>
                   اطلبها الآن
                </Button>
            </CardContent>
        </Card>
    )
}
