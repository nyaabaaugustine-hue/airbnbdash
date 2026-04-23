import { getDashboardStats } from '@/lib/actions/dashboard';
import StatCards from '@/components/dashboard/stat-cards';
import OverviewChart from '@/components/dashboard/overview-chart';
import PropertyPerformance from '@/components/dashboard/property-performance';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';

export default async function DashboardPage() {
  const stats = await getDashboardStats();

  return (
    <div className="flex-1 space-y-4">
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
    </div>
  );
}
