

'use client';

import { useMemo, useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collectionGroup, query, orderBy, where, Query } from 'firebase/firestore';
import type { Ticket } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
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
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis
} from '@/components/ui/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const statusVariant = {
  'مفتوحة': 'secondary',
  'مغلقة': 'destructive',
  'قيد المراجعة': 'default',
} as const;

type Status = keyof typeof statusVariant;
const STATUS_OPTIONS: Status[] = ['مفتوحة', 'قيد المراجعة', 'مغلقة'];
const ITEMS_PER_PAGE = 10;

export default function AdminSupportPage() {
  const firestore = useFirestore();
  const [statusFilter, setStatusFilter] = useState<Status | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const ticketsQuery = useMemo(() => {
    if (!firestore) return null;
    const baseQuery = collectionGroup(firestore, 'tickets');
    if (statusFilter === 'all') {
      return query(baseQuery, orderBy('createdDate', 'desc'));
    }
    return query(baseQuery, where('status', '==', statusFilter), orderBy('createdDate', 'desc'));
  }, [firestore, statusFilter]);
  const { data: allTickets, isLoading } = useCollection<Ticket>(ticketsQuery);


  const totalPages = useMemo(() => {
    if (!allTickets) return 0;
    return Math.ceil(allTickets.length / ITEMS_PER_PAGE);
  }, [allTickets]);

  const paginatedTickets = useMemo(() => {
    if (!allTickets) return [];
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return allTickets.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [allTickets, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return Array.from({ length: 5 }).map((_, i) => (
        <TableRow key={i}>
            {Array.from({ length: 5 }).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
        </TableRow>
      ));
    }

    if (!paginatedTickets || paginatedTickets.length === 0) {
       return (
        <TableRow>
          <TableCell colSpan={5} className="h-24 text-center">
            لا توجد تذاكر دعم تطابق هذا الفلتر.
          </TableCell>
        </TableRow>
      );
    }
    
    return paginatedTickets.map((ticket) => (
       <TableRow key={ticket.id}>
        <TableCell className="font-medium">{ticket.subject}</TableCell>
        <TableCell className="font-mono text-xs">{ticket.userId}</TableCell>
        <TableCell>
          <Badge variant={statusVariant[ticket.status]}>{ticket.status}</Badge>
        </TableCell>
        <TableCell>{new Date(ticket.createdDate).toLocaleDateString('ar-EG')}</TableCell>
          <TableCell className="text-right">
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/support/${ticket.id}?userId=${ticket.userId}`}>
              عرض و رد
            </Link>
          </Button>
        </TableCell>
      </TableRow>
    ));
  }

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
        <h1 className="text-3xl font-bold tracking-tight font-headline">إدارة الدعم الفني</h1>
        <p className="text-muted-foreground">عرض والرد على تذاكر الدعم من المستخدمين.</p>
      </div>

       <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>جميع تذاكر الدعم</CardTitle>
             <div className="w-full max-w-sm">
                <Select value={statusFilter} onValueChange={(v) => {setStatusFilter(v as Status | 'all'); setCurrentPage(1);}}>
                    <SelectTrigger>
                        <SelectValue placeholder="فلترة حسب الحالة" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">جميع الحالات</SelectItem>
                        {STATUS_OPTIONS.map(status => (
                            <SelectItem key={status} value={status}>{status}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </div>
          <CardDescription>عرض {paginatedTickets?.length || 0} من أصل {allTickets?.length || 0} تذكرة.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الموضوع</TableHead>
                <TableHead>المستخدم</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>تاريخ الإنشاء</TableHead>
                <TableHead className="text-right">إجراء</TableHead>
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
