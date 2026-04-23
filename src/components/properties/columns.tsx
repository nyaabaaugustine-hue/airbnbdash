'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, MoreHorizontal, Pencil, Trash2, BedDouble, Bath } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Property, PropertyType } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PropertyForm } from './property-form';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useData } from '@/contexts/data-context';
import { Badge } from '../ui/badge';

const ActionsCell = ({ property }: { property: Property }) => {
    const { toast } = useToast();
    const { deleteProperty } = useData();
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    
    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this property? This action cannot be undone.')) {
            return;
        }

        try {
            deleteProperty(property.id);
            toast({
                title: 'Success',
                description: 'Property deleted successfully.',
            });
        } catch (error) {
            toast({
                title: 'Error',
                description: 'Failed to delete property.',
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
        <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
            <DialogTitle>Edit Property</DialogTitle>
            <DialogDescription>
                Update the details for your property.
            </DialogDescription>
            </DialogHeader>
            <PropertyForm property={property} onFinished={() => setIsEditDialogOpen(false)} />
        </DialogContent>
    </Dialog>
  );
};

export const columns: ColumnDef<Property>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Name
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => (
        <div className="font-medium">{row.getValue('name')}</div>
    )
  },
  {
    accessorKey: 'location',
    header: 'Location',
  },
  {
    accessorKey: 'propertyType',
    header: 'Type',
    cell: ({ row }) => {
        const type = row.getValue('propertyType') as PropertyType;
        return <Badge variant="outline">{type.charAt(0) + type.slice(1).toLowerCase()}</Badge>;
    }
  },
  {
    accessorKey: 'bedrooms',
    header: 'Specs',
    cell: ({ row }) => (
        <div className="flex items-center gap-4 text-muted-foreground">
            <div className="flex items-center gap-1">
                <BedDouble className="h-4 w-4" />
                <span>{row.original.bedrooms}</span>
            </div>
            <div className="flex items-center gap-1">
                <Bath className="h-4 w-4" />
                 <span>{row.original.bathrooms}</span>
            </div>
        </div>
    )
  },
  {
    id: 'actions',
    cell: ({ row }) => <ActionsCell property={row.original} />,
  },
];
