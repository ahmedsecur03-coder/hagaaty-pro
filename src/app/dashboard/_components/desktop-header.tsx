'use client';

import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { Shield } from 'lucide-react';
import { Notifications } from '@/components/notifications';
import { UserNav } from '@/app/dashboard/_components/user-nav';
import type { User } from '@/lib/types';


export function DesktopHeader({ isAdmin, user, userData, isLoading }: { isAdmin: boolean, user: any, userData: User | null, isLoading: boolean }) {
  const router = useRouter();

  const handleAdminNav = () => {
    router.push('/admin/dashboard');
  };
  
   const appUser = !isLoading && user ? {
      name: user.displayName || userData?.name || `مستخدم`,
      email: user.email || userData?.email || "مستخدم مجهول",
      avatarUrl: user.photoURL || userData?.avatarUrl || `https://i.pravatar.cc/150?u=${user.uid}`,
      id: user.uid
  } : null;


  return (
    <header className="sticky top-0 z-10 hidden h-14 items-center justify-end gap-4 border-b bg-background/80 px-4 backdrop-blur-sm sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6 md:flex">
        <div className="flex items-center gap-2 font-body">
             {isAdmin && (
                <Button variant="outline" size="sm" onClick={handleAdminNav}>
                    <Shield className="w-4 h-4 ml-2"/>الانتقال للوحة المسؤول
                </Button>
             )}
             {!isLoading && user && <Notifications userId={user.uid} />}
            {appUser && <UserNav user={appUser} userData={userData} isAdmin={isAdmin} />}
        </div>
    </header>
  );
}
