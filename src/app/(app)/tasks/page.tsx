'use client';
import { useData } from '@/contexts/data-context';
import { columns } from '@/components/tasks/columns';
import { DataTable } from '@/components/tasks/data-table';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { TaskForm } from '@/components/tasks/task-form';
import { useState } from 'react';

export default function TasksPage() {
  const { tasks, properties } = useData();
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Tasks</h2>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Task
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Task</DialogTitle>
              <DialogDescription>
                Fill in the details for the new task.
              </DialogDescription>
            </DialogHeader>
            <TaskForm properties={properties} onFinished={() => setDialogOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <p className="text-muted-foreground mb-4">
        Manage cleaning, maintenance, and other tasks for your properties.
      </p>
      <DataTable columns={columns} data={tasks} />
    </div>
  );
}
