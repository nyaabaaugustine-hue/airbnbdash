'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Pencil, Trash2, Eye, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { InvoiceWithProperty, InvoiceStatus } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { InvoiceForm } from './invoice-form';
import { InvoiceView } from './invoice-view';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useData } from '@/contexts/data-context';
import { Badge } from '../ui/badge';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';


const StatusBadge = ({ status }: { status: InvoiceStatus }) => {
    const variant: "default" | "secondary" | "destructive" | "success" = {
        [InvoiceStatus.DRAFT]: 'secondary',
        [InvoiceStatus.SENT]: 'default',
        [InvoiceStatus.PAID]: 'success',
        [InvoiceStatus.OVERDUE]: 'destructive',
    }[status];
  return <Badge variant={variant}>{status.charAt(0) + status.slice(1).toLowerCase()}</Badge>;
};

const ActionsCell = ({ invoice }: { invoice: InvoiceWithProperty }) => {
    const { toast } = useToast();
    const { deleteInvoice, updateInvoice, properties } = useData();
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isViewOpen, setIsViewOpen] = useState(false);
    
    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this invoice?')) {
            return;
        }
        deleteInvoice(invoice.id);
        toast({ title: 'Success', description: 'Invoice deleted successfully.' });
    };

    const handleUpdateStatus = (status: InvoiceStatus) => {
        updateInvoice(invoice.id, { status });
        toast({ title: 'Status Updated', description: `Invoice marked as ${status.toLowerCase()}.` });
    }

  return (
    <>
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => setIsViewOpen(true)}>
                        <Eye className="mr-2 h-4 w-4" /> View / Print
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => setIsEditDialogOpen(true)} disabled={invoice.status === InvoiceStatus.PAID}>
                        <Pencil className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onSelect={() => handleUpdateStatus(InvoiceStatus.SENT)} disabled={invoice.status !== InvoiceStatus.DRAFT}>
                        <Send className="mr-2 h-4 w-4" /> Mark as Sent
                    </DropdownMenuItem>
                     <DropdownMenuItem onSelect={() => handleUpdateStatus(InvoiceStatus.PAID)} disabled={invoice.status === InvoiceStatus.PAID}>
                        <CheckCircle className="mr-2 h-4 w-4" /> Mark as Paid
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleDelete} className="text-destructive focus:text-destructive">
                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <DialogContent className="sm:max-w-[725px]">
                <DialogHeader>
                    <DialogTitle>Edit Invoice</DialogTitle>
                    <DialogDescription>Update the details for this invoice.</DialogDescription>
                </DialogHeader>
                <InvoiceForm invoice={invoice} properties={properties} onFinished={() => setIsEditDialogOpen(false)} />
            </DialogContent>
        </Dialog>
        <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
            <DialogContent className="sm:max-w-4xl p-0">
                <InvoiceView invoice={invoice} />
            </DialogContent>
        </Dialog>
    </>
  );
};

export const columns: ColumnDef<InvoiceWithProperty>[] = [
  {
    accessorKey: 'invoiceNumber',
    header: 'Invoice #',
    cell: ({ row }) => (
        <div className="font-medium">{row.getValue('invoiceNumber')}</div>
    )
  },
  {
    accessorKey: 'guestName',
    header: 'Guest',
  },
   {
    accessorKey: 'property.name',
    header: 'Property',
     filterFn: (row, id, value) => {
        return value.includes(row.getValue(id))
    },
  },
  {
    accessorKey: 'totalAmount',
    header: 'Amount',
    cell: ({ row }) => formatCurrency(row.original.totalAmount),
  },
  {
    accessorKey: 'dueDate',
    header: 'Due Date',
    cell: ({ row }) => format(new Date(row.original.dueDate), 'MMM dd, yyyy'),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
     filterFn: (row, id, value) => {
        return value.includes(row.getValue(id))
    },
  },
  {
    id: 'actions',
    cell: ({ row }) => <ActionsCell invoice={row.original} />,
  },
];
