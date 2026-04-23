'use client';
import { useData } from '@/contexts/data-context';
import { columns } from '@/components/tasks/columns';
import { DataTable } from '@/components/tasks/data-table';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

export default function TasksPage() {
  const { tasks } = useData();

  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Tasks</h2>
        <Button disabled>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Task
        </Button>
      </div>
      <p className="text-muted-foreground mb-4">
        Manage cleaning, maintenance, and other tasks for your properties.
      </p>
      <DataTable columns={columns} data={tasks} />
    </div>
  );
}
