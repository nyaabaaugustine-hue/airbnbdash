'use client';
import { useData } from '@/contexts/data-context';
import { columns } from '@/components/bookings/columns';
import { DataTable } from '@/components/bookings/data-table';
import { BookingForm } from '@/components/bookings/booking-form';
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

export default function BookingsPage() {
  const { bookings, properties } = useData();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Bookings</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Booking
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Booking</DialogTitle>
              <DialogDescription>
                Manually record a new booking for one of your properties.
              </DialogDescription>
            </DialogHeader>
            <BookingForm properties={properties} onFinished={() => setDialogOpen(false)}/>
          </DialogContent>
        </Dialog>
      </div>
       <p className="text-muted-foreground mb-4">
        Manage all guest bookings, past, present, and future.
      </p>
      <DataTable columns={columns} data={bookings} properties={properties}/>
    </div>
  );
}
