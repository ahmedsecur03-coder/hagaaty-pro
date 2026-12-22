

'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collectionGroup, query, where, orderBy, Query } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import {
  Card,
  CardContent,
  CardHeader,
  CardFooter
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
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';


const statusVariant = {
  مكتمل: 'default',
  'قيد التنفيذ': 'secondary',
  ملغي: 'destructive',
  جزئي: 'outline',
} as const;

const ITEMS_PER_PAGE = 10;


export default function AdminOrdersPage() {
    const firestore = useFirestore();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);

    const ordersQuery = useMemo(() => {
        if (!firestore) return null;
        
        let q: Query = collectionGroup(firestore, 'orders');

        if (statusFilter !== 'all') {
            q = query(q, where('status', '==', statusFilter));
        }

        q = query(q, orderBy('orderDate', 'desc'));
        
        return q;
    }, [firestore, statusFilter]);

    const { data: allOrders, isLoading } = useCollection<Order>(ordersQuery);
    

    const filteredOrders = useMemo(() => {
        if (!allOrders) return [];
        
        if (!searchTerm) {
          return allOrders;
        }

        const lowerCaseSearch = searchTerm.toLowerCase();
        return allOrders.filter(order => 
            order.id.toLowerCase().includes(lowerCaseSearch) ||
            order.userId.toLowerCase().includes(lowerCaseSearch) ||
            order.link.toLowerCase().includes(lowerCaseSearch)
        );

    }, [allOrders, searchTerm]);

    const totalPages = useMemo(() => {
        if (!filteredOrders) return 0;
        return Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
    }, [filteredOrders]);

    const paginatedOrders = useMemo(() => {
        if (!filteredOrders) return [];
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        return filteredOrders.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    }, [filteredOrders, currentPage]);

    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
          setCurrentPage(page);
        }
    };


    const renderContent = () => {
         if (isLoading && !paginatedOrders.length) {
            return Array.from({length: ITEMS_PER_PAGE}).map((_, i) => (
                <TableRow key={i}>
                    {Array.from({length: 6}).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
                </TableRow>
            ));
        }

        if (!paginatedOrders || paginatedOrders.length === 0) {
            return (
                <TableRow>
                    <TableCell colSpan={6} className="h-24 text-center">لا توجد طلبات تطابق بحثك.</TableCell>
                </TableRow>
            );
        }

        return paginatedOrders.map((order) => (
            <TableRow key={order.id}>
                <TableCell className="font-mono text-xs">{order.id.substring(0,8)}...</TableCell>
                <TableCell className="font-mono text-xs">{order.userId.substring(0,8)}...</TableCell>
                <TableCell className="font-medium">{order.serviceName}</TableCell>
                <TableCell><a href={order.link} className="text-primary hover:underline" target="_blank">{order.link}</a></TableCell>
                <TableCell>
                    <Badge variant={statusVariant[order.status as keyof typeof statusVariant] || 'default'}>{order.status}</Badge>
                </TableCell>
                <TableCell className="text-right">${order.charge.toFixed(2)}</TableCell>
            </TableRow>
        ));
    };

    const renderPaginationItems = () => {
        if (totalPages <= 1) return null;
        const pageNumbers: (number | 'ellipsis')[] = [];
        const visiblePages = 2;
        pageNumbers.push(1);
        if (currentPage > visiblePages + 1) {
          pageNumbers.push('ellipsis');
        }
        for (let i = Math.max(2, currentPage - visiblePages); i <= Math.min(totalPages - 1, currentPage + visiblePages); i++) {
          pageNumbers.push(i);
        }
        if (currentPage < totalPages - visiblePages) {
          pageNumbers.push('ellipsis');
        }
        if (totalPages > 1 && !pageNumbers.includes(totalPages)) {
          pageNumbers.push(totalPages);
        }
        const uniquePageNumbers = [...new Set(pageNumbers)];

        return uniquePageNumbers.map((page, index) => {
            if (page === 'ellipsis') {
                return <PaginationItem key={`ellipsis-${index}`}><PaginationEllipsis /></PaginationItem>;
            }
            return (
                <PaginationItem key={page}>
                    <PaginationLink href="#" isActive={currentPage === page} onClick={(e) => { e.preventDefault(); handlePageChange(page); }}>{page}</PaginationLink>
                </PaginationItem>
            );
        });
    };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">إدارة الطلبات</h1>
        <p className="text-muted-foreground">
          عرض وتعديل جميع طلبات SMM في النظام.
        </p>
      </div>

       <Card>
        <CardHeader>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input 
                placeholder="ابحث بالمعرف، المستخدم، أو الرابط..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger><SelectValue placeholder="فلترة حسب الحالة" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الحالات</SelectItem>
                {Object.keys(statusVariant).map(status => (
                  <SelectItem key={status} value={status}>{status}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
           <Table>
            <TableHeader>
              <TableRow>
                <TableHead>المعرف</TableHead>
                <TableHead>المستخدم</TableHead>
                <TableHead>الخدمة</TableHead>
                <TableHead>الرابط</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead className="text-right">التكلفة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {renderContent()}
            </TableBody>
          </Table>
        </CardContent>
          {totalPages > 1 && (
             <CardFooter className="justify-center border-t pt-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious href="#" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage - 1); }} disabled={currentPage === 1}/>
                    </PaginationItem>
                    {renderPaginationItems()}
                    <PaginationItem>
                      <PaginationNext href="#" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1); }} disabled={currentPage === totalPages} />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
            </CardFooter>
           )}
      </Card>
    </div>
  );
}
