import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { ReportData } from '@/lib/types';

interface ReportTableProps {
  data: ReportData[];
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
};

export function ReportTable({ data }: ReportTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Property</TableHead>
            <TableHead className="text-right">Total Income</TableHead>
            <TableHead className="text-right">Total Expenses</TableHead>
            <TableHead className="text-right">Net Profit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.length > 0 ? (
            data.map((row) => (
              <TableRow key={row.propertyId}>
                <TableCell className="font-medium">{row.propertyName}</TableCell>
                <TableCell className="text-right text-green-600">{formatCurrency(row.totalIncome)}</TableCell>
                <TableCell className="text-right text-red-600">{formatCurrency(row.totalExpenses)}</TableCell>
                <TableCell className={`text-right font-bold ${row.netProfit >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                    {formatCurrency(row.netProfit)}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center">
                No report data available.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
