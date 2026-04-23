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
                      variant={transaction.type === 'INCOME' ? 'success' : 'destructive'}
                      className='font-medium'
                  >
                      {transaction.type}
                  </Badge>
                  </TableCell>
                  <TableCell>{transaction.category}</TableCell>
                  <TableCell className={cn(`text-right font-medium`, transaction.type === 'INCOME' ? 'text-success' : 'text-destructive')}>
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
  