import { getDashboardStats } from '@/lib/actions/dashboard';
import { getTransactions } from '@/lib/actions/transactions';
import StatCards from '@/components/dashboard/stat-cards';
import OverviewChart from '@/components/dashboard/overview-chart';
import PropertyPerformance from '@/components/dashboard/property-performance';
import RecentTransactions from '@/components/dashboard/recent-transactions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';

async function getUserName() {
  const { userId: clerkId } = auth();
  if (!clerkId) return 'Guest';
  const user = await db.user.findUnique({ where: { clerkId } });
  return user?.name?.split(' ')[0] || 'Guest';
}

export default async function DashboardPage() {
  const [stats, transactions, userName] = await Promise.all([
    getDashboardStats(),
    getTransactions(),
    getUserName(),
  ]);

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Welcome back, {userName}!</h2>
      </div>
      <StatCards
        totalIncome={stats.totalIncome}
        totalExpenses={stats.totalExpenses}
        netProfit={stats.netProfit}
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Monthly Performance</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
            <Suspense fallback={<Skeleton className="h-[350px] w-full" />}>
              <OverviewChart data={stats.monthlyPerformance} />
            </Suspense>
          </CardContent>
        </Card>
        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle>Property Performance</CardTitle>
          </CardHeader>
          <CardContent>
             <Suspense fallback={<Skeleton className="h-[350px] w-full" />}>
              <PropertyPerformance properties={stats.propertyPerformance} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
      <RecentTransactions transactions={recentTransactions} />
    </div>
  );
}
