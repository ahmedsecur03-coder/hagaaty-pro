
"use client";

import Link from 'next/link';
import { Bell, Shield } from 'lucide-react';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarInset,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { adminNavItems } from '@/lib/placeholder-data';
import Logo from '@/components/logo';
import { useUser, useDoc, useFirestore } from '@/firebase';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { doc } from 'firebase/firestore';
import type { User } from '@/lib/types';
import { Notifications } from '@/components/notifications';
import { cn } from '@/lib/utils';
import { DashboardSkeleton } from '../dashboard/_components/dashboard-skeleton';
import { UserNav } from '@/app/dashboard/_components/user-nav';


function AdminHeader({ user, isLoading }: { user: any | null | undefined, isLoading: boolean }) {
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const appUser = useMemo(() => {
    if (!user) return null;
    return {
      name: user?.displayName || "مسؤول",
      email: user?.email || "admin@example.com",
      avatarUrl: user?.photoURL || `https://i.pravatar.cc/150?u=${user?.uid}`,
      id: user?.uid || 'N/A'
    };
  }, [user]);

  return (
     <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
        <SidebarTrigger className="md:hidden" />
        <div className="ml-auto flex items-center gap-4">
             {isClient && !isLoading && appUser && <Notifications userId={appUser.id} isAdmin />}
            {isClient && !isLoading && appUser ? (
                <UserNav user={appUser} userData={null} isAdmin={true} />
             ) : (
                <Skeleton className="h-10 w-10 rounded-full" />
             )}
        </div>
    </header>
  );
}


function AdminNavItems() {
  const { state } = useSidebar();
  const isCollapsible = state === "collapsed";
  const pathname = usePathname();

  return (
    <>
        {adminNavItems.map((item) => (
            <SidebarMenuItem key={item.href}>
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                             <SidebarMenuButton asChild isActive={pathname === item.href}>
                                <Link href={item.href}>
                                    <item.icon />
                                    <span>{item.label}</span>
                                </Link>
                            </SidebarMenuButton>
                        </TooltipTrigger>
                        {isCollapsible && <TooltipContent side="right" align="center">{item.label}</TooltipContent>}
                    </Tooltip>
                </TooltipProvider>
            </SidebarMenuItem>
        ))}
    </>
  )
}


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  const userDocRef = useMemo(() => (firestore && user ? doc(firestore, `users/${user.uid}`) : null), [firestore, user]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const isLoading = isUserLoading || isUserDataLoading;
  
  const isAdmin = !isLoading && (userData?.role === 'admin');

  useEffect(() => {
    if (!isLoading && isClient) {
      if (!user) {
        router.push('/login');
      } else if (!isAdmin) {
        router.push('/dashboard');
      }
    }
  }, [user, isAdmin, isLoading, router, isClient]);


  if (!isClient || isLoading || !isAdmin) {
    return (
      <div className="flex min-h-screen w-full">
        <div className="hidden md:block w-64 bg-muted/40 border-l p-4">
          <div className="flex h-12 items-center justify-center px-4 mb-4">
            <Logo />
          </div>
          <div className="flex flex-col gap-2">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
        <div className="flex-1">
          <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <Skeleton className="h-8 w-8 md:hidden" />
            <div className="flex items-center gap-2 ml-auto">
              <Skeleton className="h-10 w-10 rounded-full" />
              <Skeleton className="h-10 w-10 rounded-full" />
            </div>
          </header>
          <main className="flex flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
             <DashboardSkeleton />
          </main>
        </div>
      </div>
    );
  }
  
  return (
    <SidebarProvider>
      <Sidebar side="right" collapsible="icon">
        <SidebarHeader>
          <div className="flex h-16 items-center justify-between px-4 group-data-[collapsible=icon]:hidden">
            <Logo />
          </div>
           <div className="hidden h-16 items-center justify-center px-4 group-data-[collapsible=icon]:flex">
             <Logo />
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
             <AdminNavItems />
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <div className={cn("flex flex-col flex-1 transition-all duration-300 ease-in-out", 
           "md:peer-data-[state=expanded]:[margin-right:16rem]",
           "md:peer-data-[state=collapsed]:[margin-right:4rem]"
      )}>
        <AdminHeader user={user} isLoading={isLoading} />
        <main className="flex flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
          {children}
        </main>
      </div>
    </SidebarProvider>
  );
}
