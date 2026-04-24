'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, PlusCircle, Trash, X } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn, formatCurrency } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Property, Invoice, InvoiceStatus } from '@/lib/types';
import { DialogClose } from '../ui/dialog';
import { useData } from '@/contexts/data-context';
import { Textarea } from '../ui/textarea';
import { Separator } from '../ui/separator';

const invoiceItemSchema = z.object({
  description: z.string().min(1, 'Description is required.'),
  quantity: z.coerce.number().min(1, 'Qty must be at least 1.'),
  unitPrice: z.coerce.number().min(0.01, 'Price must be positive.'),
});

const formSchema = z.object({
  guestName: z.string().min(2, 'Guest name is required.'),
  propertyId: z.string().min(1, 'Please select a property.'),
  issueDate: z.date(),
  dueDate: z.date(),
  items: z.array(invoiceItemSchema).min(1, 'At least one item is required.'),
  notes: z.string().optional(),
});

type InvoiceFormValues = z.infer<typeof formSchema>;

type InvoiceFormProps = {
    invoice?: Invoice;
    properties: Property[];
    onFinished?: () => void;
}

export function InvoiceForm({ invoice, properties, onFinished }: InvoiceFormProps) {
  const { toast } = useToast();
  const { addInvoice, updateInvoice } = useData();

  const defaultItems = invoice?.items.length
    ? invoice.items
    : [{ description: '', quantity: 1, unitPrice: 0 }];

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      guestName: invoice?.guestName || '',
      propertyId: invoice?.propertyId || '',
      issueDate: invoice ? new Date(invoice.issueDate) : new Date(),
      dueDate: invoice ? new Date(invoice.dueDate) : new Date(),
      items: defaultItems,
      notes: invoice?.notes || '',
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const watchedItems = form.watch("items");
  const totalAmount = watchedItems.reduce((acc, current) => acc + (current.quantity || 0) * (current.unitPrice || 0), 0);


  function onSubmit(values: InvoiceFormValues) {
     try {
        const invoiceData = {
            ...values,
            issueDate: values.issueDate.toISOString(),
            dueDate: values.dueDate.toISOString(),
        }
        if(invoice) {
            updateInvoice(invoice.id, invoiceData);
            toast({ title: 'Success', description: 'Invoice updated successfully.' });
        } else {
            addInvoice(invoiceData);
            toast({ title: 'Success', description: 'Invoice created successfully.' });
        }
        if(onFinished) onFinished();
    } catch (error) {
        toast({ title: 'Error', description: `Failed to save invoice.`, variant: 'destructive' })
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="guestName"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Guest Name</FormLabel>
                <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="propertyId"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Property</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                    <SelectTrigger><SelectValue placeholder="Select a property" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {properties.map((prop) => (
                        <SelectItem key={prop.id} value={prop.id}>{prop.name}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
                control={form.control}
                name="issueDate"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Issue Date</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button variant={'outline'} className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}>
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
            />
            <FormField
                control={form.control}
                name="dueDate"
                render={({ field }) => (
                    <FormItem className="flex flex-col">
                    <FormLabel>Due Date</FormLabel>
                    <Popover>
                        <PopoverTrigger asChild>
                        <FormControl>
                            <Button variant={'outline'} className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}>
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                        </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                    </Popover>
                    <FormMessage />
                    </FormItem>
                )}
            />
        </div>
        
        <Separator />

        <div>
            <FormLabel>Invoice Items</FormLabel>
            <div className="space-y-2 mt-2">
                {fields.map((field, index) => (
                    <div key={field.id} className="flex gap-2 items-start p-2 border rounded-md">
                        <div className="grid gap-2 flex-grow" style={{ gridTemplateColumns: '1fr 60px 80px 80px'}}>
                            <FormField
                                control={form.control}
                                name={`items.${index}.description`}
                                render={({ field }) => (
                                    <FormItem>
                                    {index === 0 && <FormLabel className="text-xs">Description</FormLabel>}
                                    <FormControl><Input placeholder="e.g. Late Checkout" {...field} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`items.${index}.quantity`}
                                render={({ field }) => (
                                    <FormItem>
                                    {index === 0 && <FormLabel className="text-xs">Qty</FormLabel>}
                                    <FormControl><Input type="number" {...field} /></FormControl>
                                    </FormMessage>
                                )}
                            />
                             <FormField
                                control={form.control}
                                name={`items.${index}.unitPrice`}
                                render={({ field }) => (
                                    <FormItem>
                                     {index === 0 && <FormLabel className="text-xs">Unit Price</FormLabel>}
                                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                                    </FormMessage>
                                )}
                            />
                             <div className="flex flex-col">
                                {index === 0 && <FormLabel className="text-xs">Total</FormLabel>}
                                <div className="h-10 flex items-center text-sm font-medium">
                                    {formatCurrency((watchedItems[index]?.quantity || 0) * (watchedItems[index]?.unitPrice || 0))}
                                </div>
                             </div>
                        </div>
                        <Button type="button" variant="ghost" size="icon" className="mt-6" onClick={() => remove(index)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                ))}
                 <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
                    >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Item
                </Button>
            </div>
        </div>

        <Separator />
        
        <div className="flex justify-end">
            <div className="w-full max-w-xs space-y-2">
                 <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span>{formatCurrency(totalAmount)}</span>
                 </div>
            </div>
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea placeholder="Optional notes for the guest..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2 pt-4">
            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save Invoice'}
            </Button>
        </div>
      </form>
    </Form>
  );
}
