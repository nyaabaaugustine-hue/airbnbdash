'use client';
import { useData } from '@/contexts/data-context';
import { columns } from '@/components/properties/columns';
import { DataTable } from '@/components/properties/data-table';
import { PropertyForm } from '@/components/properties/property-form';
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

export default function PropertiesPage() {
  const { properties } = useData();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Properties</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Property
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Property</DialogTitle>
              <DialogDescription>
                Fill in the details for your new property.
              </DialogDescription>
            </DialogHeader>
            <PropertyForm onFinished={() => setDialogOpen(false)}/>
          </DialogContent>
        </Dialog>
      </div>
      <DataTable columns={columns} data={properties} />
    </div>
  );
}
