'use client';

import { ColumnDef } from '@tanstack/react-table';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BookingWithProperty, BookingStatus } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { BookingForm } from './booking-form';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useData } from '@/contexts/data-context';
import { Badge } from '../ui/badge';
import { format } from 'date-fns';

const StatusBadge = ({ status }: { status: BookingStatus }) => {
  switch (status) {
    case 'UPCOMING':
      return <Badge variant="secondary">Upcoming</Badge>;
    case 'ACTIVE':
      return <Badge>Active</Badge>;
    case 'COMPLETED':
      return <Badge variant="success">Completed</Badge>;
    case 'CANCELED':
        return <Badge variant="destructive">Canceled</Badge>;
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
};

const ActionsCell = ({ booking }: { booking: BookingWithProperty }) => {
    const { toast } = useToast();
    const { deleteBooking, properties } = useData();
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    
    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this booking?')) {
            return;
        }

        try {
            deleteBooking(booking.id);
            toast({
                title: 'Success',
                description: 'Booking deleted successfully.',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to delete booking.',
                variant: 'destructive',
            });
        }
    };

  return (
    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DropdownMenu>
        <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreHorizontal className="h-4 w-4" />
            </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
            <DialogTrigger asChild>
                <DropdownMenuItem>
                    <Pencil className="mr-2 h-4 w-4" />
                    Edit
                </DropdownMenuItem>
            </DialogTrigger>
            <DropdownMenuItem onClick={handleDelete} className="text-red-500">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
            </DropdownMenuItem>
        </DropdownMenuContent>
        </DropdownMenu>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
            <DialogTitle>Edit Booking</DialogTitle>
            <DialogDescription>
                Update the details for this booking.
            </DialogDescription>
            </DialogHeader>
            <BookingForm booking={booking} properties={properties} onFinished={() => setIsEditDialogOpen(false)} />
        </DialogContent>
    </Dialog>
  );
};

export const columns: ColumnDef<BookingWithProperty>[] = [
  {
    accessorKey: 'guestName',
    header: 'Guest',
    cell: ({ row }) => (
        <div className="font-medium">{row.getValue('guestName')}</div>
    )
  },
   {
    accessorKey: 'property.name',
    header: 'Property',
  },
  {
    accessorKey: 'checkIn',
    header: 'Dates',
    cell: ({ row }) => (
      <div>
        <p>{format(new Date(row.original.checkIn), 'MMM dd, yyyy')}</p>
        <p className="text-muted-foreground">to {format(new Date(row.original.checkOut), 'MMM dd, yyyy')}</p>
      </div>
    )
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
    cell: ({ row }) => <ActionsCell booking={row.original} />,
  },
];
