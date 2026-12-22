"use client";

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarFooter,
  useSidebar,
} from '@/components/ui/sidebar';
import Logo from '@/components/logo';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useMemo } from 'react';
import type { User } from '@/lib/types';
import { doc } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { BottomNavBar } from './_components/bottom-nav';
import { MobileHeader } from './_components/mobile-header';
import { DesktopHeader } from './_components/desktop-header';
import { NavItems } from './_components/nav-items';
import { DashboardSkeleton } from './_components/dashboard-skeleton';
import { Skeleton } from '@/components/ui/skeleton';
import { UserNav } from './_components/user-nav';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import Link from 'next/link';

// A specific component for the sidebar footer to handle its different states
function SidebarUserFooter({ user, userData, isAdmin, isLoading }: { user: any; userData: User | null; isAdmin: boolean, isLoading: boolean }) {
    const { state } = useSidebar();
    
    const appUser = useMemo(() => {
        if (!user) return null;
        return {
            name: user.displayName || userData?.name || "مستخدم",
            email: user.email || userData?.email || "N/A",
            avatarUrl: user.photoURL || userData?.avatarUrl || `https://i.pravatar.cc/150?u=${user.uid}`,
            id: user.uid
        };
    }, [user, userData]);

    if (isLoading || !appUser) {
        return (
            <div className="flex items-center gap-3 p-4 border-t border-sidebar-border">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="group-data-[collapsible=icon]:hidden space-y-2">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-3 w-16" />
                </div>
            </div>
        );
    }
    
    if (state === 'collapsed') {
        return (
            <div className="p-2">
                <UserNav user={appUser} userData={userData} isAdmin={isAdmin} />
            </div>
        );
    }

    return (
        <div className="flex items-center gap-3 p-4 border-t border-sidebar-border">
            <Avatar className="h-10 w-10">
                <AvatarImage src={appUser.avatarUrl} alt={appUser.name} />
                <AvatarFallback>{appUser.name?.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="group-data-[collapsible=icon]:hidden">
                <p className="font-semibold text-sm">{appUser.name}</p>
                <p className="text-xs text-muted-foreground">{userData?.rank || ''}</p>
            </div>
        </div>
    );
}


export default function DashboardLayout({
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

  const userDocRef = useMemo(
    () => (firestore && user ? doc(firestore, `users/${user.uid}`) : null),
    [firestore, user]
  );
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  useEffect(() => {
    if (!isUserLoading && isClient && !user) {
        router.push('/login');
    }
  }, [user, isUserLoading, router, isClient]);
  
  const isLoading = isUserLoading || isUserDataLoading;
  
  const isAdmin = !isLoading && (userData?.role === 'admin');

  if (!isClient || isLoading || !user) {
    return (
        <DashboardSkeleton />
    );
  }
  
  return (
    <SidebarProvider>
      <Sidebar side="right" collapsible="icon" className="hidden md:block">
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
            <NavItems />
          </SidebarMenu>
        </SidebarContent>
         <SidebarFooter>
            <SidebarUserFooter user={user} userData={userData} isAdmin={isAdmin} isLoading={isLoading}/>
         </SidebarFooter>
      </Sidebar>
      
      <div className={cn("flex flex-col flex-1 transition-all duration-300 ease-in-out", 
           "md:peer-data-[state=expanded]:[margin-right:16rem]",
           "md:peer-data-[state=collapsed]:[margin-right:4rem]"
      )}>
        <MobileHeader isAdmin={isAdmin} user={user} userData={userData} />
        <DesktopHeader isAdmin={isAdmin} user={user} userData={userData} isLoading={isLoading}/>
        
        <main className="flex-1 flex-col gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 mb-20 md:mb-0">
          {children}
        </main>
        
        <BottomNavBar />
      </div>

    </SidebarProvider>
  );
}
