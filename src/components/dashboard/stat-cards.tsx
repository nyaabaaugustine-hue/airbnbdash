'use client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DollarSign, TrendingUp, TrendingDown, Percent, BadgePercent, BedDouble } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import AnimatedStatCounter from './animated-stat-counter';

type StatCardsProps = {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  occupancyRate: number;
  profitMargin: number;
  adr: number;
  revPar: number;
};

export default function StatCards({
  totalIncome,
  totalExpenses,
  netProfit,
  occupancyRate,
  profitMargin,
  adr,
  revPar
}: StatCardsProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <TrendingUp className="h-4 w-4 text-success" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <AnimatedStatCounter value={totalIncome} prefix="$" />
          </div>
          <p className="text-xs text-muted-foreground">For selected period</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <TrendingDown className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
             <AnimatedStatCounter value={totalExpenses} prefix="$" />
          </div>
          <p className="text-xs text-muted-foreground">For selected period</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Net Profit</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className={cn(`text-2xl font-bold`, netProfit >= 0 ? 'text-success' : 'text-destructive')}>
            <AnimatedStatCounter value={netProfit} prefix={netProfit < 0 ? "-$" : "$"} decimals={2} />
          </div>
          <p className="text-xs text-muted-foreground">For selected period</p>
        </CardContent>
      </Card>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Profit Margin</CardTitle>
          <BadgePercent className={cn(`h-4 w-4`, profitMargin >= 0 ? 'text-success' : 'text-destructive')} />
        </CardHeader>
        <CardContent>
          <div className={cn(`text-2xl font-bold`, profitMargin >= 0 ? 'text-success' : 'text-destructive')}>
            <AnimatedStatCounter value={profitMargin} suffix="%" decimals={1} />
          </div>
          <p className="text-xs text-muted-foreground">Net Profit / Income</p>
        </CardContent>
      </Card>
       <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
          <Percent className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <AnimatedStatCounter value={occupancyRate} suffix="%" decimals={1} />
          </div>
          <p className="text-xs text-muted-foreground">For selected period</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg. Daily Rate (ADR)</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <AnimatedStatCounter value={adr} prefix="$" />
          </div>
          <p className="text-xs text-muted-foreground">Income / Booked Nights</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">RevPAR</CardTitle>
          <BedDouble className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            <AnimatedStatCounter value={revPar} prefix="$" />
          </div>
          <p className="text-xs text-muted-foreground">Income / Available Nights</p>
        </CardContent>
      </Card>
    </div>
  );
}
