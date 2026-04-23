import { getTransactions } from '@/lib/actions/transactions';
import { getProperties } from '@/lib/actions/properties';
import { columns } from '@/components/transactions/columns';
import { DataTable } from '@/components/transactions/data-table';
import { TransactionForm } from '@/components/transactions/transaction-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PlusCircle } from 'lucide-react';
import type { Property } from '@prisma/client';

export default async function TransactionsPage() {
  const [transactions, properties] = await Promise.all([
    getTransactions(),
    getProperties(),
  ]);

  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Transactions</h2>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Transaction
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Transaction</DialogTitle>
              <DialogDescription>
                Record a new income or expense.
              </DialogDescription>
            </DialogHeader>
            <TransactionForm properties={properties as Property[]} />
          </DialogContent>
        </Dialog>
      </div>
      <DataTable columns={columns} data={transactions} properties={properties as Property[]} />
    </div>
  );
}
