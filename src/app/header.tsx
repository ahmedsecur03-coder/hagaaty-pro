
'use client';

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { UserPlus } from 'lucide-react';
import Logo from '@/components/logo';
import React from 'react';
import { publicNavItems } from '@/lib/placeholder-data';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Menu } from 'lucide-react';

const ListItem = React.forwardRef<
  React.ElementRef<"a">,
  React.ComponentPropsWithoutRef<"a">
>(({ className, title, children, ...props }, ref) => {
  return (
    <li>
      <NavigationMenuLink asChild>
        <a
          ref={ref}
          className={cn(
            "block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground",
            className
          )}
          {...props}
        >
          <div className="text-sm font-medium leading-none">{title}</div>
          <p className="line-clamp-2 text-sm leading-snug text-muted-foreground">
            {children}
          </p>
        </a>
      </NavigationMenuLink>
    </li>
  );
});
ListItem.displayName = "ListItem";


export default function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur-sm">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-4">
            <Logo />
             <NavigationMenu className="hidden md:flex">
                <NavigationMenuList>
                   {publicNavItems.map((item) => (
                    <NavigationMenuItem key={item.label}>
                      {item.children ? (
                        <>
                          <NavigationMenuTrigger>{item.label}</NavigationMenuTrigger>
                          <NavigationMenuContent>
                            <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] ">
                              {item.children.map((component) => (
                                <ListItem key={component.label} href={component.href} title={component.label}>
                                  {component.description}
                                </ListItem>
                              ))}
                            </ul>
                          </NavigationMenuContent>
                        </>
                      ) : (
                         <Link href={item.href || '#'} passHref legacyBehavior>
                           <NavigationMenuLink active={pathname === item.href} className={navigationMenuTriggerStyle()}>
                                {item.label}
                           </NavigationMenuLink>
                         </Link>
                      )}
                    </NavigationMenuItem>
                  ))}
                </NavigationMenuList>
              </NavigationMenu>
        </div>
        <div className="flex items-center gap-2">
             <div className="md:hidden">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Menu className="h-6 w-6" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                   <nav className="grid gap-6 text-lg font-medium mt-8">
                     {publicNavItems.map(item => (
                        <Link key={item.label} href={item.href || '#'} className="flex items-center gap-4 px-2.5 text-muted-foreground hover:text-foreground">
                            {item.icon && <item.icon className="h-5 w-5" />}
                            {item.label}
                        </Link>
                     ))}
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
             <div className="hidden sm:flex items-center gap-2">
                <Button asChild>
                    <Link href="/signup">
                        <UserPlus className="ml-2" />
                        ابدأ الآن
                    </Link>
                </Button>
            </div>
        </div>
      </div>
    </header>
  );
}
