
'use client';

import { useMemo, useState } from 'react';
import { useFirestore, useCollection } from '@/firebase';
import { collection, query, where, orderBy, limit } from 'firebase/firestore';
import type { SystemLog } from '@/lib/types';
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
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, Info, Terminal, FileWarning } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Level = SystemLog['level'];

const levelConfig: { [key in Level]: { variant: 'secondary' | 'default' | 'destructive'; icon: React.ElementType } } = {
  info: {
    variant: 'secondary',
    icon: Info,
  },
  warning: {
    variant: 'default',
    icon: FileWarning,
  },
  error: {
    variant: 'destructive',
    icon: AlertTriangle,
  },
};

export default function SystemLogPage() {
  const firestore = useFirestore();
  const [levelFilter, setLevelFilter] = useState<Level | 'all'>('all');
  
  const logsQuery = useMemo(() => {
    if (!firestore) return null;
    let q = query(collection(firestore, 'systemLogs'), orderBy('timestamp', 'desc'), limit(100));
    if (levelFilter !== 'all') {
      q = query(q, where('level', '==', levelFilter));
    }
    return q;
  }, [firestore, levelFilter]);
  
  const { data: filteredLogs, isLoading } = useCollection<SystemLog>(logsQuery);

  const renderContent = () => {
    if (isLoading) {
      return Array.from({length: 10}).map((_, i) => (
        <TableRow key={i}>
            {Array.from({length: 4}).map((_, j) => <TableCell key={j}><Skeleton className="h-5 w-full" /></TableCell>)}
        </TableRow>
      ));
    }

    if (!filteredLogs || filteredLogs.length === 0) {
       return (
        <TableRow>
          <TableCell colSpan={4} className="h-24 text-center">
            لا توجد سجلات في النظام تطابق هذا الفلتر.
          </TableCell>
        </TableRow>
      );
    }
    
    return filteredLogs.map((log) => {
        const config = levelConfig[log.level] || levelConfig.info;
        const Icon = config.icon;
        return (
            <TableRow key={log.id}>
                <TableCell>
                    <Badge variant={config.variant} className="gap-1">
                        <Icon className="h-3 w-3" />
                        {log.level.toUpperCase()}
                    </Badge>
                </TableCell>
                <TableCell className="font-medium">{log.message}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{log.event}</TableCell>
                <TableCell className="text-muted-foreground">{new Date(log.timestamp).toLocaleString('ar-EG')}</TableCell>
            </TableRow>
        );
    });
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold tracking-tight font-headline flex items-center gap-2">
                <Terminal className="h-8 w-8"/>
                سجل أحداث النظام
            </h1>
            <p className="text-muted-foreground">عرض مباشر لأهم الأحداث التي تتم داخل المنصة.</p>
        </div>
         <div className="flex gap-2">
            <Button variant={levelFilter === 'all' ? 'default' : 'outline'} onClick={() => setLevelFilter('all')}>الكل</Button>
            {(Object.keys(levelConfig) as Level[]).map(level => (
              <Button key={level} variant={levelFilter === level ? 'default' : 'outline'} onClick={() => setLevelFilter(level)}>{level}</Button>
            ))}
          </div>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>آخر 100 حدث</CardTitle>
           <CardDescription>يتم عرض الأحداث من الأحدث إلى الأقدم بناءً على الفلتر المحدد.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">المستوى</TableHead>
                <TableHead>الرسالة</TableHead>
                <TableHead>الحدث</TableHead>
                <TableHead>الوقت</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {renderContent()}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
