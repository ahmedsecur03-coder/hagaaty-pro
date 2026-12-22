'use client';

import Logo from '@/components/logo';
import { UserNav } from './user-nav';
import { Notifications } from '@/components/notifications';
import type { User } from '@/lib/types';


export function MobileHeader({ isAdmin, user, userData }: { isAdmin: boolean, user: any, userData: User | null }) {
   const appUser = user ? {
      name: user.displayName || userData?.name || `مستخدم`,
      email: user.email || userData?.email || "مستخدم مجهول",
      avatarUrl: user.photoURL || userData?.avatarUrl || `https://i.pravatar.cc/150?u=${user.uid}`,
      id: user.uid
  } : null;

  return (
    <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background/95 px-4 backdrop-blur-sm md:hidden">
      <Logo />
      <div className="flex items-center gap-2 font-body">
        {user && <Notifications userId={user.uid} />}
        {appUser && <UserNav user={appUser} userData={userData} isAdmin={isAdmin} />}
      </div>
    </header>
  );
}
