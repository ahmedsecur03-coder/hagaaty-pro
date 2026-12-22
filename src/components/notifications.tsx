
'use client';

import { useFirestore, useCollection } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import type { SystemLog } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Bell, AlertTriangle, Info } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from './ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';
import { useMemo } from 'react';

const levelConfig = {
  info: {
    icon: Info,
    color: "text-blue-400",
  },
  warning: {
    icon: AlertTriangle,
     color: "text-yellow-400",
  },
  error: {
    icon: AlertTriangle,
    color: "text-destructive",
  },
};

export function Notifications({ userId, isAdmin = false }: { userId: string, isAdmin?: boolean }) {
  const firestore = useFirestore();

  const notificationsQuery = useMemo(() => {
    if (!firestore) return null;
    
    // Admins get system-wide notifications
    if (isAdmin) {
        return query(collection(firestore, 'systemLogs'), orderBy('timestamp', 'desc'), limit(10));
    }
    
    // Regular users get notifications from their own subcollection
    return query(collection(firestore, `users/${userId}/notifications`), orderBy('timestamp', 'desc'), limit(10));

  }, [firestore, userId, isAdmin]);
  
  const { data: logs, isLoading } = useCollection<SystemLog>(notificationsQuery);
  
  // In a real app, you'd have a 'read' status on notifications. For now, we'll just count them.
  const unreadCount = logs?.length || 0;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 justify-center p-0">{unreadCount}</Badge>
          )}
          <span className="sr-only">الإشعارات</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel>الإشعارات</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {isLoading ? (
            <div className="p-2 space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        ) : logs && logs.length > 0 ? (
          logs.map(log => {
             const config = levelConfig[log.level] || levelConfig.info;
             const Icon = config.icon;
             return (
                <DropdownMenuItem key={log.id} className="flex items-start gap-3">
                  <Icon className={`mt-1 h-4 w-4 ${config.color}`} />
                  <div className="flex-1">
                    <p className="text-sm leading-snug">{log.message}</p>
                    <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true, locale: ar })}
                    </p>
                  </div>
                </DropdownMenuItem>
            )
          })
        ) : (
          <p className="p-4 text-center text-sm text-muted-foreground">لا توجد إشعارات جديدة.</p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
