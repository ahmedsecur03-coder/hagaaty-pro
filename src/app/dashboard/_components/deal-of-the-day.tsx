'use client';

import { useFirestore, useDoc } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Service } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Tag } from 'lucide-react';
import { useMemo } from 'react';

export function DealOfTheDay({
  serviceId,
  onOrderNow,
}: {
  serviceId: string;
  onOrderNow: (serviceId: string) => void;
}) {
  const firestore = useFirestore();

  const serviceDocRef = useMemo(
    () => (firestore && serviceId ? doc(firestore, 'services', serviceId) : null),
    [firestore, serviceId]
  );
  const { data: service, isLoading } = useDoc<Service>(serviceDocRef);

  if (isLoading) {
    return (
      <div className="apple-card p-5 space-y-3">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-10 w-full rounded-xl" />
      </div>
    );
  }

  if (!service) {
    return null;
  }

  return (
    <div className="apple-card p-5 space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <h3 className="text-base font-bold text-foreground">صفقة اليوم</h3>
          <p className="text-xs text-muted-foreground line-clamp-1">
            {service.platform} · {service.category}
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Tag className="w-4 h-4" />
        </div>
      </div>

      <div className="rounded-xl bg-muted/50 px-4 py-3 flex items-baseline justify-between">
        <span className="text-xs text-muted-foreground">لكل 1000</span>
        <span className="text-2xl font-bold text-primary tabular-nums">
          ${service.price.toFixed(4)}
        </span>
      </div>

      <Button
        type="button"
        className="w-full h-10 rounded-xl font-semibold"
        onClick={() => onOrderNow(service.id)}
      >
        اطلب الصفقة الآن
      </Button>
    </div>
  );
}
