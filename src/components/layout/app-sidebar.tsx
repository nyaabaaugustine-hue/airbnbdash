'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DollarSign, Home, Package, FileText, Landmark, ClipboardList, CalendarDays, Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/properties', icon: Package, label: 'Properties' },
  { href: '/bookings', icon: CalendarDays, label: 'Bookings' },
  { href: '/transactions', icon: DollarSign, label: 'Transactions' },
  { href: '/reports', icon: FileText, label: 'Reports' },
  { href: '/tasks', icon: ClipboardList, label: 'Tasks' },
  { href: '/invoices', icon: Receipt, label: 'Invoicing' },
];

export default function AppSidebar() {
  const pathname = usePathname();

  return (
    <div className="hidden border-r bg-background md:block">
      <div className="flex h-full max-h-screen flex-col gap-2">
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <Landmark className="h-6 w-6 text-primary" />
            <span className="">StayLedger</span>
          </Link>
        </div>
        <div className="flex-1">
          <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
            {navItems.map(({ href, icon: Icon, label }) => {
              const isActive = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2 transition-all hover:text-primary',
                    isActive
                      ? 'bg-muted text-primary'
                      : 'text-muted-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
