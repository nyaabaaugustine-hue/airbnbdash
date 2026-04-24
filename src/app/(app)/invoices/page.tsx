'use client';
import { useData } from '@/contexts/data-context';
import { columns } from '@/components/invoices/columns';
import { DataTable } from '@/components/invoices/data-table';
import { InvoiceForm } from '@/components/invoices/invoice-form';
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
import { useState } from 'react';

export default function InvoicesPage() {
  const { invoices, properties } = useData();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Invoicing</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Invoice
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[725px]">
            <DialogHeader>
              <DialogTitle>Create New Invoice</DialogTitle>
              <DialogDescription>
                Fill in the details to create a new invoice for a guest.
              </DialogDescription>
            </DialogHeader>
            <InvoiceForm properties={properties} onFinished={() => setDialogOpen(false)}/>
          </DialogContent>
        </Dialog>
      </div>
       <p className="text-muted-foreground mb-4">
        Create and manage invoices for additional services or charges.
      </p>
      <DataTable columns={columns} data={invoices} properties={properties}/>
    </div>
  );
}
