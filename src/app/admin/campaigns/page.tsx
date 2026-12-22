

'use client';

import { useMemo, useState, useEffect } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collectionGroup, query, where, Query, orderBy } from 'firebase/firestore';
import type { Campaign } from '@/lib/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CampaignActions } from './_components/campaign-actions';
import { getUpdatedCampaign } from '@/lib/campaign-simulator';

const statusVariant = {
  'نشط': 'default',
  'متوقف': 'secondary',
  'مكتمل': 'outline',
  'بانتظار المراجعة': 'destructive',
} as const;

type Status = keyof typeof statusVariant;

function CampaignsAdminSkeleton() {
    return (
        <Card>
            <CardHeader>
                <div className="flex flex-wrap gap-2">
                    <Skeleton className="h-10 w-20" />
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-20" />
                    <Skeleton className="h-10 w-20" />
                    <Skeleton className="h-10 w-24" />
                </div>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            {Array.from({ length: 7 }).map((_, i) => <TableHead key={i}><Skeleton className="h-5 w-full" /></TableHead>)}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={i}>
                                {Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-6 w-full" /></TableCell>)}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function CampaignRow({ campaign: initialCampaign, forceCollectionUpdate }: { campaign: Campaign, forceCollectionUpdate: () => void }) {
    const [campaign, setCampaign] = useState(initialCampaign);
    
    useEffect(() => {
        const updateCampaign = async () => {
            const updated = await getUpdatedCampaign(initialCampaign);
            setCampaign(updated);
        };
        updateCampaign();
    }, [initialCampaign]);
    
    return (
        <TableRow>
            <TableCell className="font-medium">{campaign.name}</TableCell>
            <TableCell className="font-mono text-xs">{campaign.userId.substring(0, 10)}...</TableCell>
            <TableCell>{campaign.platform}</TableCell>
            <TableCell><Badge variant={statusVariant[campaign.status] || 'secondary'}>{campaign.status}</Badge></TableCell>
            <TableCell>${(campaign.spend || 0).toFixed(2)}</TableCell>
            <TableCell>${campaign.budget.toFixed(2)}</TableCell>
            <TableCell className="text-right">
                <CampaignActions campaign={initialCampaign} forceCollectionUpdate={forceCollectionUpdate} />
            </TableCell>
        </TableRow>
    );
}


export default function AdminCampaignsPage() {
  const firestore = useFirestore();
  const [filter, setFilter] = useState<Status | 'all'>('بانتظار المراجعة');

  const campaignsQuery = useMemo(() => {
    if (!firestore) return null;
    
    const baseQuery = collectionGroup(firestore, 'campaigns');

    if (filter === 'all') {
        return query(baseQuery, orderBy('startDate', 'desc'));
    }
    
    return query(baseQuery, where('status', '==', filter), orderBy('startDate', 'desc'));

  }, [firestore, filter]);
  const { data: campaigns, isLoading, forceCollectionUpdate } = useCollection<Campaign>(campaignsQuery);


  const renderContent = () => {
    if (!campaigns || campaigns.length === 0) {
      return (
        <TableRow>
          <TableCell colSpan={7} className="h-24 text-center">
            لا توجد حملات تطابق هذا الفلتر.
          </TableCell>
        </TableRow>
      );
    }
    return campaigns.map((campaign) => (
      <CampaignRow key={campaign.id} campaign={campaign} forceCollectionUpdate={forceCollectionUpdate} />
    ));
  }

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight font-headline">إدارة الحملات</h1>
        <p className="text-muted-foreground">
          مراجعة الحملات الإعلانية للمستخدمين والموافقة عليها أو رفضها.
        </p>
      </div>
      
      {isLoading && !campaigns ? <CampaignsAdminSkeleton /> : (
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                <Button variant={filter === 'all' ? 'default' : 'outline'} onClick={() => setFilter('all')}>الكل</Button>
                {(Object.keys(statusVariant) as Status[]).map(status => (
                  <Button key={status} variant={filter === status ? 'default' : 'outline'} onClick={() => setFilter(status)}>{status}</Button>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>الحملة</TableHead>
                    <TableHead>المستخدم</TableHead>
                    <TableHead>المنصة</TableHead>
                    <TableHead>الحالة</TableHead>
                    <TableHead>الإنفاق</TableHead>
                    <TableHead>الميزانية</TableHead>
                    <TableHead className="text-right">إجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {Array.from({ length: 7 }).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
                      </TableRow>
                    ))
                  ) : renderContent()}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
      )}
    </div>
  );
}
