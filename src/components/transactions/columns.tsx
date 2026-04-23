'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TransactionWithProperty } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { useData } from '@/contexts/data-context';
import { useToast } from '@/hooks/use-toast';

export const columns: ColumnDef<TransactionWithProperty>[] = [
  {
    accessorKey: 'type',
    header: 'Type',
    cell: ({ row }) => {
        const type = row.getValue('type') as string;
        return (
            <Badge variant={type === 'INCOME' ? 'success' : 'destructive'} className="font-medium">
                {type}
            </Badge>
        )
    },
    filterFn: (row, id, value) => {
        return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: 'property.name',
    header: 'Property',
  },
  {
    accessorKey: 'category',
    header: 'Category',
  },
  {
    accessorKey: 'amount',
    header: ({ column }) => {
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
          >
            Amount
            <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        );
      },
    cell: ({ row }) => {
        const type = row.original.type;
        const amount = formatCurrency(row.original.amount);
        return (
            <span className={cn('font-medium', type === 'INCOME' ? 'text-success' : 'text-destructive')}>
                {type === 'INCOME' ? '+' : '-'}{amount}
            </span>
        )
    },
  },
  {
    accessorKey: 'date',
    header: 'Date',
    cell: ({ row }) => new Date(row.original.date).toLocaleDateString(),
  },
  {
    accessorKey: 'description',
    header: 'Description',
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const { deleteTransaction } = useData();
      const { toast } = useToast();

      const handleDelete = () => {
        if (!confirm('Are you sure you want to delete this transaction?')) {
            return;
        }
        try {
            deleteTransaction(row.original.id);
            toast({
                title: 'Success',
                description: 'Transaction deleted successfully.',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to delete transaction.',
                variant: 'destructive',
            });
        }
      }

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem disabled>
              <Pencil className="mr-2 h-4 w-4" /> Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={handleDelete} className="text-red-500">
              <Trash2 className="mr-2 h-4 w-4" /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
