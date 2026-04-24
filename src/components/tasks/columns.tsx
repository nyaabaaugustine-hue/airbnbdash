'use client';

import { ColumnDef } from '@tanstack/react-table';
import { ArrowUpDown, CheckSquare, MoreHorizontal, Square } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TaskWithProperty, TaskStatus, TaskPriority } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { useData } from '@/contexts/data-context';
import { Checkbox } from '../ui/checkbox';
import { useToast } from '@/hooks/use-toast';

const StatusBadge = ({ status }: { status: TaskStatus }) => {
  switch (status) {
    case 'PENDING':
      return <Badge variant="secondary">Pending</Badge>;
    case 'IN_PROGRESS':
      return <Badge>In Progress</Badge>;
    case 'COMPLETED':
      return <Badge variant="success">Completed</Badge>;
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
};

const PriorityBadge = ({ priority }: { priority: TaskPriority }) => {
  switch (priority) {
    case 'HIGH':
      return <Badge variant="destructive">High</Badge>;
    case 'MEDIUM':
      return <Badge>Medium</Badge>;
    case 'LOW':
      return <Badge variant="secondary">Low</Badge>;
    default:
      return <Badge variant="outline">Unknown</Badge>;
  }
};

export const columns: ColumnDef<TaskWithProperty>[] = [
  {
    id: 'select',
    header: ({ table }) => {
        const { updateTask } = useData();
        const { toast } = useToast();
        const handleMarkAllAsComplete = () => {
            table.getFilteredSelectedRowModel().rows.forEach(row => {
                if (row.original.status !== TaskStatus.COMPLETED) {
                    updateTask(row.original.id, { status: TaskStatus.COMPLETED });
                }
            });
            toast({ title: "Tasks updated", description: "Selected tasks marked as complete."});
            table.toggleAllPageRowsSelected(false);
        }

        const isAnySelected = table.getIsSomeRowsSelected() || table.getIsAllPageRowsSelected();

      return (
        <div className="flex items-center gap-2">
            <Checkbox
              checked={
                table.getIsAllPageRowsSelected() ||
                (table.getIsSomeRowsSelected() && 'indeterminate')
              }
              onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
              aria-label="Select all"
            />
            {isAnySelected && (
                 <Button variant="ghost" size="icon" onClick={handleMarkAllAsComplete}>
                    <CheckSquare className="h-4 w-4" />
                </Button>
            )}
        </div>
      );
    },
    cell: ({ row }) => {
        const { updateTask } = useData();
        const { toast } = useToast();
        const handleToggle = (value: boolean) => {
             row.toggleSelected(!!value);
             if (value && row.original.status !== TaskStatus.COMPLETED) {
                 updateTask(row.original.id, { status: TaskStatus.COMPLETED });
                 toast({ title: "Task Completed", description: `Marked "${row.original.title}" as complete.`});
             }
        }
      return (
        <Checkbox
          checked={row.getIsSelected() || row.original.status === TaskStatus.COMPLETED}
          onCheckedChange={handleToggle}
          aria-label="Select row"
        />
      );
    },
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'title',
    header: 'Title',
    cell: ({ row }) => (
        <div className="font-medium">{row.original.title}</div>
    )
  },
  {
    accessorKey: 'property.name',
    header: 'Property',
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => <StatusBadge status={row.original.status} />,
  },
  {
    accessorKey: 'priority',
    header: 'Priority',
    cell: ({ row }) => <PriorityBadge priority={row.original.priority} />,
  },
  {
    accessorKey: 'dueDate',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Due Date
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => new Date(row.original.dueDate).toLocaleDateString(),
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      const { updateTask } = useData();
      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Open menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onClick={() => updateTask(row.original.id, { status: TaskStatus.PENDING })}
            >
              <Square className="mr-2 h-4 w-4" /> Mark as Pending
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => updateTask(row.original.id, { status: TaskStatus.COMPLETED })}
            >
              <CheckSquare className="mr-2 h-4 w-4" /> Mark as Completed
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
