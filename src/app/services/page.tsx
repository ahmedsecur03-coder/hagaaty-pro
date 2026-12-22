

'use client';

import { useState, useMemo } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Service } from '@/lib/types';
import { Search, ListFilter, ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from '@/components/ui/pagination';
import PublicLayout from '../public-layout';
import { PLATFORM_ICONS } from '@/lib/icon-data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import React from 'react';
import { Badge } from '@/components/ui/badge';

const ITEMS_PER_PAGE = 20;

function ServicesPageSkeleton() {
    return (
        <div className="space-y-6 pb-8">
            <div>
                <Skeleton className="h-8 w-1/3" />
                <Skeleton className="h-5 w-2/3 mt-2" />
            </div>
            <Card>
                <CardHeader>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Skeleton className="h-10 w-full" />
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <div className="border rounded-lg overflow-hidden">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    {Array.from({ length: 5 }).map((_, i) => <TableHead key={i}><Skeleton className="h-5" /></TableHead>)}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {Array.from({ length: 10 }).map((_, i) => (
                                    <TableRow key={i}>
                                        {Array.from({ length: 5 }).map((_, j) => <TableCell key={j}><Skeleton className="h-5" /></TableCell>)}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}


export default function ServicesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const firestore = useFirestore();

  const servicesQuery = useMemo(() => firestore ? query(collection(firestore, 'services')) : null, [firestore]);
  const { data: allServices, isLoading } = useCollection<Service>(servicesQuery);

  const platforms = useMemo(() => {
    if (!allServices) return [];
    const platformOrder = ['Instagram', 'TikTok', 'Facebook', 'YouTube', 'Telegram', 'X (Twitter)', 'Snapchat', 'Kwai', 'VK', 'WhatsApp', 'خدمات الألعاب', 'خرائط جوجل', 'Threads', 'Kick', 'Clubhouse', 'زيارات مواقع'];
    const uniquePlatforms = [...new Set(allServices.map(s => s.platform))];
    uniquePlatforms.sort((a, b) => {
        const indexA = platformOrder.indexOf(a);
        const indexB = platformOrder.indexOf(b);
        if (indexA === -1) return 1;
        if (indexB === -1) return -1;
        return indexA - indexB;
    });

    return ['all', ...uniquePlatforms];
  }, [allServices]);

  const filteredServices = useMemo(() => {
    if (!allServices) return [];
    
    let services = allServices;
    
    if (selectedPlatform !== 'all') {
        services = services.filter(service => service.platform === selectedPlatform);
    }
    
    if (searchTerm) {
        const lowerCaseSearch = searchTerm.toLowerCase();
        services = services.filter(service => 
            service.id.toLowerCase().includes(lowerCaseSearch) ||
            service.category.toLowerCase().includes(lowerCaseSearch) ||
            (service.description && service.description.toLowerCase().includes(lowerCaseSearch))
        );
    }
    return services;
  }, [allServices, selectedPlatform, searchTerm]);

  const totalPages = Math.ceil(filteredServices.length / ITEMS_PER_PAGE);

  const paginatedServices = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredServices.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredServices, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const renderPaginationItems = () => {
    if (totalPages <= 1) return null;
    
    const pageNumbers: (number | 'ellipsis')[] = [];
    const visiblePages = 2; // Pages around current page

    pageNumbers.push(1);

    if (currentPage > visiblePages + 2) {
      pageNumbers.push('ellipsis');
    }

    for (let i = Math.max(2, currentPage - visiblePages); i <= Math.min(totalPages - 1, currentPage + visiblePages); i++) {
      pageNumbers.push(i);
    }

    if (currentPage < totalPages - (visiblePages + 1)) {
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
                <PaginationLink href="/dashboard" isActive={currentPage === page} onClick={(e) => { e.preventDefault(); handlePageChange(page); }}>{page}</PaginationLink>
            </PaginationItem>
        );
    });
  };

  if (isLoading && !allServices) {
    return <PublicLayout><ServicesPageSkeleton /></PublicLayout>;
  }

  return (
    <PublicLayout>
      <div className="space-y-6 pb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight font-headline">كتالوج الخدمات</h1>
          <p className="text-muted-foreground">
            تصفح، ابحث، وفلتر جميع خدماتنا للعثور على ما تحتاجه بالضبط.
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="ابحث بالرقم، الاسم، أو الوصف..."
                  className="pr-10"
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
             <ScrollArea className="w-full pb-4">
                <div className="flex space-x-2">
                    {platforms.map(platform => {
                        const Icon = PLATFORM_ICONS[platform as string] || ListFilter;
                        return (
                             <Button 
                                key={platform as string}
                                variant={selectedPlatform === platform ? "default" : "outline"}
                                onClick={() => {
                                    setSelectedPlatform(platform as string)
                                    setCurrentPage(1);
                                }}
                                className="flex-shrink-0"
                            >
                                <Icon className={cn("w-4 h-4", platform === 'all' ? 'ml-0' : 'ml-2')}/>
                                {platform === 'all' ? 'الكل' : platform}
                            </Button>
                        );
                    })}
                </div>
            </ScrollArea>

            {/* Responsive Table/Card List */}
            <div className="md:border md:rounded-lg md:overflow-hidden">
                <Table className="hidden md:table">
                    <TableHeader>
                    <TableRow>
                        <TableHead>الخدمة</TableHead>
                        <TableHead>المنصة/الفئة</TableHead>
                        <TableHead>السعر/1k</TableHead>
                        <TableHead>الحدود</TableHead>
                        <TableHead className="text-left">الإجراء</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {paginatedServices.length > 0 ? paginatedServices.map((service) => (
                        <TableRow key={service.id}>
                        <TableCell>
                            <Link href={`/services/${service.id}`} className="font-bold hover:underline">{service.id}</Link>
                            <p className="text-xs text-muted-foreground max-w-xs line-clamp-1">{service.description}</p>
                        </TableCell>
                        <TableCell>
                            <div className="flex items-center gap-2">
                                <div className="p-1 bg-muted rounded-md">
                                    {React.createElement(PLATFORM_ICONS[service.platform] || PLATFORM_ICONS.Default, { className: 'w-4 h-4' })}
                                </div>
                                <Badge variant="outline">{service.category}</Badge>
                            </div>
                        </TableCell>
                        <TableCell className="font-mono">${service.price.toFixed(4)}</TableCell>
                        <TableCell>{service.min} / {service.max}</TableCell>
                        <TableCell className="text-left">
                            <Button size="sm" asChild>
                               <Link href={`/dashboard?serviceId=${service.id}`}>
                                   <ChevronLeft className="h-4 w-4 mr-1"/>
                                   اطلب الآن
                                </Link>
                            </Button>
                        </TableCell>
                        </TableRow>
                    )) : (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center h-48">
                                <div className="flex flex-col items-center justify-center gap-4">
                                     <Search className="w-16 h-16 text-muted-foreground/30" />
                                    <p className="text-muted-foreground">لا توجد خدمات تطابق بحثك.</p>
                                </div>
                            </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
                 <div className="grid grid-cols-1 gap-4 md:hidden">
                    {paginatedServices.length > 0 ? paginatedServices.map(service => (
                        <Card key={service.id} className="bg-card/50">
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                     <Link href={`/services/${service.id}`} className="font-bold text-lg hover:underline">{service.id}</Link>
                                     <div className="p-2 bg-muted rounded-md">
                                        {React.createElement(PLATFORM_ICONS[service.platform] || PLATFORM_ICONS.Default, { className: 'w-5 h-5' })}
                                    </div>
                                </div>
                                 <CardDescription>{service.platform} / <Badge variant="secondary">{service.category}</Badge></CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-2 text-sm">
                                <p className="text-muted-foreground line-clamp-2">{service.description}</p>
                                <div className="flex justify-between items-center pt-2">
                                    <div className="font-mono text-primary text-lg">${service.price.toFixed(4)} <span className="text-xs text-muted-foreground">/1k</span></div>
                                    <div className="text-xs text-muted-foreground">الحدود: {service.min}/{service.max}</div>
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button size="sm" asChild className="w-full">
                                    <Link href={`/dashboard?serviceId=${service.id}`}>
                                        <ChevronLeft className="h-4 w-4 mr-1"/>
                                        اطلب الآن
                                    </Link>
                                </Button>
                            </CardFooter>
                        </Card>
                    )) : (
                         <div className="text-center h-48 flex flex-col items-center justify-center gap-4">
                             <Search className="w-16 h-16 text-muted-foreground/30" />
                            <p className="text-muted-foreground">لا توجد خدمات تطابق بحثك.</p>
                        </div>
                    )}
                 </div>
            </div>
          </CardContent>
          {totalPages > 1 && (
             <CardFooter className="justify-center border-t pt-4">
                <Pagination>
                  <PaginationContent>
                    <PaginationItem>
                      <PaginationPrevious href="/dashboard" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage - 1); }} disabled={currentPage === 1}/>
                    </PaginationItem>
                    {renderPaginationItems()}
                    <PaginationItem>
                      <PaginationNext href="/dashboard" onClick={(e) => { e.preventDefault(); handlePageChange(currentPage + 1); }} disabled={currentPage === totalPages} />
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
            </CardFooter>
           )}
        </Card>
      </div>
    </PublicLayout>
  );
}
