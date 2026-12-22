'use client';
import { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useCollection, useFirestore } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { Skeleton } from "@/components/ui/skeleton";

const statusVariant = {
  'مكتمل': 'default',
  'قيد التنفيذ': 'secondary',
  'ملغي': 'destructive',
  'جزئي': 'outline',
} as const;

export function RecentOrdersCard({ userId }: { userId: string }) {
    const firestore = useFirestore();
    
    const ordersQuery = useMemo(
      () => (firestore ? query(collection(firestore, `users/${userId}/orders`), orderBy('orderDate', 'desc'), limit(5)) : null),
      [firestore, userId]
    );
    const { data: recentOrders, isLoading: isOrdersLoading } = useCollection<Order>(ordersQuery);

    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">آخر 5 طلبات</CardTitle>
            </CardHeader>
            <CardContent>
                {isOrdersLoading ? (
                    <div className="space-y-2">
                        {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}
                    </div>
                ) : (
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>الخدمة</TableHead>
                            <TableHead>الحالة</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentOrders && recentOrders.length > 0 ? (
                            recentOrders.map((order) => (
                                <TableRow key={order.id}>
                                <TableCell className="font-medium">{order.serviceName}</TableCell>
                                <TableCell>
                                    <Badge variant={statusVariant[order.status] || 'default'}>{order.status}</Badge>
                                </TableCell>
                                </TableRow>
                            ))
                            ) : (
                            <TableRow>
                                <TableCell colSpan={2} className="text-center h-24">
                                لا توجد طلبات لعرضها.
                                </TableCell>
                            </TableRow>
                            )}
                        </TableBody>
                    </Table>
                )}
            </CardContent>
        </Card>
    );
}
