import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import type { ReportData } from '@/lib/types';
import { formatCurrency, cn } from '@/lib/utils';

interface ReportTableProps {
  data: ReportData[];
}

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
                <TableCell className="text-right text-success">{formatCurrency(row.totalIncome)}</TableCell>
                <TableCell className="text-right text-destructive">{formatCurrency(row.totalExpenses)}</TableCell>
                <TableCell className={cn(`text-right font-bold`, row.netProfit >= 0 ? 'text-success' : 'text-destructive')}>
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
