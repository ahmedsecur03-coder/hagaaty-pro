'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { dashboardNavItems } from '@/lib/placeholder-data';
import type { NestedNavItem } from '@/lib/types';
import {
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubTrigger,
  SidebarMenuSubContent,
  SidebarMenuSubButton,
  SidebarMenuButton,
  useSidebar
} from '@/components/ui/sidebar';
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent
} from '@/components/ui/tooltip';
import { ChevronDown } from 'lucide-react';
import React from 'react';

export function NavItems() {
  const { state } = useSidebar();
  const isCollapsible = state === "collapsed";
  const pathname = usePathname();

  const renderNavItems = (items: NestedNavItem[]) => {
    return items.map((item) => (
      <SidebarMenuItem key={item.label}>
        {item.children ? (
          <SidebarMenuSub>
            <SidebarMenuSubTrigger>
                <div className='flex items-center gap-2'>
                    {item.icon && <item.icon />}
                    <span>{item.label}</span>
                </div>
                <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-data-[state=open]:rotate-180"/>
            </SidebarMenuSubTrigger>
            <SidebarMenuSubContent>
              {item.children.map((child) => (
                 <SidebarMenuSubButton asChild key={child.href} isActive={pathname.startsWith(child.href || '#')}>
                    <Link href={child.href || '#'}>
                        {child.icon && <child.icon className="w-4 h-4" />}
                        <span>{child.label}</span>
                    </Link>
                </SidebarMenuSubButton>
              ))}
            </SidebarMenuSubContent>
          </SidebarMenuSub>
        ) : (
           <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                 <SidebarMenuButton asChild isActive={pathname === item.href}>
                    <Link href={item.href || '#'}>
                        {item.icon && <item.icon />}
                        <span>{item.label}</span>
                    </Link>
                </SidebarMenuButton>
              </TooltipTrigger>
               {isCollapsible && <TooltipContent side="left" align="center">{item.label}</TooltipContent>}
            </Tooltip>
           </TooltipProvider>
        )}
      </SidebarMenuItem>
    ));
  };

  return <>{renderNavItems(dashboardNavItems)}</>;
}
