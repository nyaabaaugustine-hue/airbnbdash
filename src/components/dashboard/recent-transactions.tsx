import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@/components/ui/table';
  import { Badge } from '@/components/ui/badge';
  import { TransactionWithProperty } from '@/lib/types';
  import { formatCurrency, cn } from '@/lib/utils';
  import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../ui/card';
  
  interface RecentTransactionsProps {
    transactions: TransactionWithProperty[];
  }
  
  export default function RecentTransactions({ transactions }: RecentTransactionsProps) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
          <CardDescription>
              Here are the most recent transactions from your properties.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell>
                    <div className="font-medium">{transaction.property.name}</div>
                    <div className="text-sm text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</div>
                  </TableCell>
                  <TableCell>
                  <Badge
                      variant="outline"
                      className={cn(
                      'font-medium',
                      transaction.type === 'INCOME'
                          ? 'border-green-200 bg-green-100 text-green-800 dark:border-green-900 dark:bg-green-900/40 dark:text-green-300'
                          : 'border-red-200 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-900/40 dark:text-red-300'
                      )}
                  >
                      {transaction.type}
                  </Badge>
                  </TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell className={`text-right font-medium ${transaction.type === 'INCOME' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                    {formatCurrency(transaction.amount)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    );
  }
  