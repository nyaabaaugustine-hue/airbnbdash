'use client';
import { useData } from '@/contexts/data-context';
import StatCards from '@/components/dashboard/stat-cards';
import OverviewChart from '@/components/dashboard/overview-chart';
import PropertyPerformance from '@/components/dashboard/property-performance';
import RecentActivity from '@/components/dashboard/recent-activity';
import ExpenseBreakdownChart from '@/components/dashboard/expense-breakdown-chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Suspense, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/contexts/auth-context';
import { format, startOfMonth, endOfMonth, subMonths, differenceInDays } from 'date-fns';
import { Transaction, Booking, Property, TransactionType, Task } from '@/lib/types';
import { Clock, Activity } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';


type DateRangeOption = '30d' | '90d' | 'all';

function getDashboardStats(
  transactions: Transaction[], 
  properties: Property[],
  bookings: Booking[],
  tasks: Task[],
  dateRange: DateRangeOption
) {
    const now = new Date();
    let startDate: Date;
    switch(dateRange) {
        case '30d':
            startDate = subMonths(now, 1);
            break;
        case '90d':
            startDate = subMonths(now, 3);
            break;
        case 'all':
        default:
            startDate = new Date(0); // Epoch start for all time
            break;
    }

    const filteredTransactions = transactions.filter(t => new Date(t.date) >= startDate);
    const filteredBookings = bookings.filter(b => new Date(b.checkIn) >= startDate);
    const filteredTasks = tasks.filter(t => new Date(t.updatedAt) >= startDate);


    const totalIncome = filteredTransactions
        .filter((t) => t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = filteredTransactions
        .filter((t) => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + t.amount, 0);

    const netProfit = totalIncome - totalExpenses;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;

    const monthlyPerformance = [];
    for (let i = 5; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const monthStart = startOfMonth(date);
        const monthEnd = endOfMonth(date);

        const monthIncome = transactions // use all transactions for historical chart
            .filter(
                (t) =>
                    t.type === TransactionType.INCOME &&
                    new Date(t.date) >= monthStart &&
                    new Date(t.date) <= monthEnd
            )
            .reduce((sum, t) => sum + t.amount, 0);

        const monthExpenses = transactions // use all transactions for historical chart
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
        const propertyIncome = filteredTransactions
            .filter((t) => t.propertyId === property.id && t.type === TransactionType.INCOME)
            .reduce((sum, t) => sum + t.amount, 0);

        const propertyExpenses = filteredTransactions
            .filter((t) => t.propertyId === property.id && t.type === TransactionType.EXPENSE)
            .reduce((sum, t) => sum + t.amount, 0);

        propertyPerformance.push({
            id: property.id,
            name: property.name,
            netProfit: propertyIncome - propertyExpenses,
        });
    }

    const expenseBreakdown = filteredTransactions
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((acc, t) => {
            const category = t.category;
            if (!acc[category]) {
                acc[category] = 0;
            }
            acc[category] += t.amount;
            return acc;
        }, {} as Record<string, number>);

    const expenseChartData = Object.entries(expenseBreakdown).map(([name, value]) => ({ name, value }));

    const occupiedDaysInPeriod = filteredBookings.reduce((acc, booking) => {
        return acc + differenceInDays(new Date(booking.checkOut), new Date(booking.checkIn));
    }, 0);

    const daysInPeriod = differenceInDays(now, startDate);
    const totalAvailableDays = properties.length * (dateRange === 'all' ? 365 : daysInPeriod);
    const occupancyRate = totalAvailableDays > 0 ? (occupiedDaysInPeriod / totalAvailableDays) * 100 : 0;
    
    const adr = occupiedDaysInPeriod > 0 ? totalIncome / occupiedDaysInPeriod : 0;
    const revPar = totalAvailableDays > 0 ? totalIncome / totalAvailableDays : 0;

    const recentActivities = [
        ...filteredTransactions.map(t => ({
            id: t.id,
            type: 'transaction' as const,
            date: new Date(t.date),
            text: `${t.type === TransactionType.INCOME ? 'Income' : 'Expense'} of ${formatCurrency(t.amount)} recorded for ${properties.find(p => p.id === t.propertyId)?.name}.`,
        })),
        ...filteredBookings.map(b => ({
            id: b.id,
            type: 'booking' as const,
            date: new Date(b.checkIn),
            text: `Booking for ${b.guestName} at ${properties.find(p => p.id === b.propertyId)?.name} starts.`,
        })),
        ...filteredTasks.map(t => ({
            id: t.id,
            type: 'task' as const,
            date: new Date(t.updatedAt),
            text: `Task '${t.title}' was updated to ${t.status.replace('_', ' ').toLowerCase()}.`,
        }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 15);


    return {
        totalIncome,
        totalExpenses,
        netProfit,
        profitMargin,
        occupancyRate,
        adr,
        revPar,
        monthlyPerformance,
        propertyPerformance: propertyPerformance.sort((a, b) => b.netProfit - a.netProfit),
        expenseChartData,
        recentTransactions: filteredTransactions.slice(0, 5),
        recentActivities,
    };
}


export default function DashboardPage() {
  const { user } = useAuth();
  const { transactions, properties, bookings, tasks } = useData();
  const [dateRange, setDateRange] = useState<DateRangeOption>('30d');

  const stats = getDashboardStats(transactions, properties, bookings, tasks, dateRange);
  
  const upcomingCheckIns = bookings
    .filter(booking => new Date(booking.checkIn) >= new Date())
    .sort((a,b) => new Date(a.checkIn).getTime() - new Date(b.checkIn).getTime())
    .slice(0, 5);

  return (
    <div className="flex-1 space-y-4">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Welcome back, {user?.username}!</h2>
         <Select onValueChange={(value: DateRangeOption) => setDateRange(value)} defaultValue={dateRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
      </div>
      <StatCards
        totalIncome={stats.totalIncome}
        totalExpenses={stats.totalExpenses}
        netProfit={stats.netProfit}
        occupancyRate={stats.occupancyRate}
        profitMargin={stats.profitMargin}
        adr={stats.adr}
        revPar={stats.revPar}
      />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Monthly Performance</CardTitle>
             <CardDescription>Overview of the last 6 months.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <Suspense fallback={<Skeleton className="h-[350px] w-full" />}>
              <OverviewChart data={stats.monthlyPerformance} />
            </Suspense>
          </CardContent>
        </Card>
         <Card className="col-span-4 lg:col-span-3">
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
            <CardDescription>Spending by category for the selected period.</CardDescription>
          </CardHeader>
          <CardContent>
             <Suspense fallback={<Skeleton className="h-[350px] w-full" />}>
              <ExpenseBreakdownChart data={stats.expenseChartData} />
            </Suspense>
          </CardContent>
        </Card>
      </div>
       <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
         <Card className="col-span-4">
            <CardHeader>
                <CardTitle>Property Performance</CardTitle>
                <CardDescription>Net profit per property for the selected period.</CardDescription>
            </CardHeader>
            <CardContent>
                <PropertyPerformance properties={stats.propertyPerformance} />
            </CardContent>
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
        <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-7">
            <RecentActivity activities={stats.recentActivities} />
        </div>
    </div>
  );
}
