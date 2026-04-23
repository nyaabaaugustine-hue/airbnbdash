'use client';
import { useData } from '@/contexts/data-context';
import StatCards from '@/components/dashboard/stat-cards';
import OverviewChart from '@/components/dashboard/overview-chart';
import PropertyPerformance from '@/components/dashboard/property-performance';
import RecentTransactions from '@/components/dashboard/recent-transactions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import { TransactionType } from '@prisma/client';
import { Clock } from 'lucide-react';

function getDashboardStats(transactions: any[], properties: any[]) {
    const totalIncome = transactions
        .filter((t) => t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = transactions
        .filter((t) => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + t.amount, 0);

    const netProfit = totalIncome - totalExpenses;

    const monthlyPerformance = [];
    for (let i = 5; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const monthStart = startOfMonth(date);
        const monthEnd = endOfMonth(date);

        const monthIncome = transactions
            .filter(
                (t) =>
                    t.type === TransactionType.INCOME &&
                    new Date(t.date) >= monthStart &&
                    new Date(t.date) <= monthEnd
            )
            .reduce((sum, t) => sum + t.amount, 0);

        const monthExpenses = transactions
            .filter(
                (t) =>
                    t.type === TransactionType.EXPENSE &&
                    new Date(t.date) >= monthStart &&
                    new Date(t.date) <= monthEnd
            )
            .reduce((sum, t) => sum + t.amount, 0);
            
        monthlyPerformance.push({
            month: format(monthStart, 'MMM'),
            income: monthIncome,
            expenses: monthExpenses,
        });
    }

    const propertyPerformance = [];
    for (const property of properties) {
        const propertyIncome = transactions
            .filter((t) => t.propertyId === property.id && t.type === TransactionType.INCOME)
            .reduce((sum, t) => sum + t.amount, 0);

        const propertyExpenses = transactions
            .filter((t) => t.propertyId === property.id && t.type === TransactionType.EXPENSE)
            .reduce((sum, t) => sum + t.amount, 0);

        propertyPerformance.push({
            id: property.id,
            name: property.name,
            netProfit: propertyIncome - propertyExpenses,
        });
    }

    return {
        totalIncome,
        totalExpenses,
        netProfit,
        monthlyPerformance,
        propertyPerformance: propertyPerformance.sort((a, b) => b.netProfit - a.netProfit),
    };
}


export default function DashboardPage() {
  const { user } = useAuth();
  const { transactions, properties, bookings } = useData();

  const stats = getDashboardStats(transactions, properties);
  const recentTransactions = transactions.slice(0, 5);

  const upcomingCheckIns = bookings
    .filter(booking => new Date(booking.checkIn) >= new Date())
    .sort((a,b) => new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime())
    .slice(0, 5);

  const totalDaysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const occupiedDays = bookings.reduce((acc, booking) => {
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);
    if (checkIn.getMonth() === new Date().getMonth() || checkOut.getMonth() === new Date().getMonth()) {
      const start = checkIn.getMonth() === new Date().getMonth() ? checkIn.getDate() : 1;
      const end = checkOut.getMonth() === new Date().getMonth() ? checkOut.getDate() : totalDaysInMonth;
      return acc + (end - start);
    }
    return acc;
  }, 0);

  const occupancyRate = (occupiedDays / (totalDaysInMonth * properties.length)) * 100;

  return (
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Welcome back, {user?.username}!</h2>
      </div>
      <StatCards
        totalIncome={stats.totalIncome}
        totalExpenses={stats.totalExpenses}
        netProfit={stats.netProfit}
        occupancyRate={occupancyRate}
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
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
            <RecentTransactions transactions={recentTransactions} />
        </Card>
        <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="mr-2 h-5 w-5" />
              Upcoming Check-ins
            </CardTitle>
            <CardDescription>
              Guests arriving soon at your properties.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingCheckIns.length > 0 ? (
                upcomingCheckIns.map(booking => (
                  <div key={booking.id} className="flex items-center">
                    <div>
                      <p className="font-medium">{booking.guestName}</p>
                      <p className="text-sm text-muted-foreground">
                        {properties.find(p => p.id === booking.propertyId)?.name}
                      </p>
                    </div>
                    <div className="ml-auto text-right">
                      <p className="font-medium">{format(new Date(booking.checkIn), 'MMM dd, yyyy')}</p>
                      <p className="text-sm text-muted-foreground">Check-in</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground text-center pt-8">No upcoming check-ins.</p>
              )}
            </div>
          </CardContent>
        </Card>
       </div>
    </div>
  );
}
