'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { CalendarIcon, Sparkles } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Property, TransactionType } from '@prisma/client';
import { createTransaction, getCategorySuggestion } from '@/lib/actions/transactions';
import { useState } from 'react';
import { DialogClose } from '../ui/dialog';

const formSchema = z.object({
  type: z.nativeEnum(TransactionType),
  propertyId: z.string().min(1, 'Please select a property.'),
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
  date: z.date(),
  category: z.string().min(1, 'Please select a category.'),
  description: z.string().min(2, 'Description must be at least 2 characters.'),
});

const incomeCategories = [
    'Booking Payouts',
    'Extra Guest Fees',
    'Cleaning Fee Income',
    'Other'
];
const expenseCategories = [
    'Cleaning cost',
    'Repairs & maintenance',
    'Utilities',
    'Supplies',
    'Airbnb service fees',
    'Other'
];

type TransactionFormProps = {
  properties: Property[];
};

export function TransactionForm({ properties }: TransactionFormProps) {
  const { toast } = useToast();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        type: TransactionType.EXPENSE,
        amount: 0.00,
        date: new Date(),
        description: '',
    },
  });

  const transactionType = form.watch('type');

  const handleGetSuggestion = async () => {
    const description = form.getValues('description');
    if (!description) {
        toast({ title: 'Please enter a description first.', variant: 'destructive' });
        return;
    }
    setIsSuggesting(true);
    try {
      const result = await getCategorySuggestion(description);
      if (result) {
        form.setValue('category', result);
        toast({ title: 'AI Suggestion', description: `Category set to "${result}".`});
      } else {
        toast({ title: 'AI Suggestion', description: 'Could not determine a category.', variant: 'destructive' });
      }
    } catch (error) {
        console.error("Failed to get suggestion", error);
        toast({ title: 'Error', description: 'Failed to get AI suggestion.', variant: 'destructive' });
    } finally {
      setIsSuggesting(false);
    }
  };


  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
        await createTransaction(values);
        toast({
            title: 'Success',
            description: 'Transaction created successfully.',
        });
        form.reset();
    } catch (error) {
        toast({
            title: 'Error',
            description: `Failed to create transaction.`,
            variant: 'destructive'
        })
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select transaction type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="INCOME">Income</SelectItem>
                  <SelectItem value="EXPENSE">Expense</SelectItem>
                </SelectContent>
              </Select>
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
                  <SelectTrigger>
                    <SelectValue placeholder="Select a property" />
                  </SelectTrigger>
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
        <FormField
          control={form.control}
          name="amount"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Amount</FormLabel>
              <FormControl>
                <Input type="number" step="0.01" placeholder="0.00" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full pl-3 text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Textarea placeholder="e.g. Monthly electricity bill" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="category"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
               <div className="flex gap-2">
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                    {(transactionType === 'INCOME' ? incomeCategories : expenseCategories).map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                </SelectContent>
              </Select>
               {transactionType === 'EXPENSE' && (
                <Button type="button" size="icon" variant="outline" onClick={handleGetSuggestion} disabled={isSuggesting}>
                    {isSuggesting ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div> : <Sparkles className="h-4 w-4" />}
                </Button>
               )}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
            <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save Transaction'}
            </Button>
        </div>
      </form>
    </Form>
  );
}
