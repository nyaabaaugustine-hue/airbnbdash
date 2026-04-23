'use client';

import { useData } from '@/contexts/data-context';
import { ReportTable } from '@/components/reports/report-table';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { TransactionType } from '@prisma/client';

export default function ReportsPage() {
  const { transactions, properties } = useData();
    
  const reportData = properties.map(property => {
    const propertyTransactions = transactions.filter(t => t.propertyId === property.id);
    const totalIncome = propertyTransactions
      .filter(t => t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalExpenses = propertyTransactions
      .filter(t => t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);

    const netProfit = totalIncome - totalExpenses;

    return {
      propertyId: property.id,
      propertyName: property.name,
      totalIncome,
      totalExpenses,
      netProfit,
    };
  });


  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Revenue</h2>
        <Button disabled>
            <Download className="mr-2 h-4 w-4" /> Export to CSV
        </Button>
      </div>
      <p className="text-muted-foreground mb-4">
        Here is a summary of your financial performance per property.
      </p>
      <ReportTable data={reportData} />
    </div>
  );
}
