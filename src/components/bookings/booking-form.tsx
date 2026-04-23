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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { Property, Booking, BookingStatus } from '@/lib/types';
import { DialogClose } from '../ui/dialog';
import { useData } from '@/contexts/data-context';
import { DateRange } from 'react-day-picker';

const formSchema = z.object({
  guestName: z.string().min(2, 'Guest name must be at least 2 characters.'),
  propertyId: z.string().min(1, 'Please select a property.'),
  dates: z.object({
      from: z.date(),
      to: z.date()
  }).refine(data => data.from && data.to, { message: 'Please select a date range.'}),
  status: z.nativeEnum(BookingStatus)
});

type BookingFormProps = {
    booking?: Booking;
    properties: Property[];
    onFinished?: () => void;
}

export function BookingForm({ booking, properties, onFinished }: BookingFormProps) {
  const { toast } = useToast();
  const { addBooking, updateBooking } = useData();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      guestName: booking?.guestName || '',
      propertyId: booking?.propertyId || '',
      dates: {
          from: booking ? new Date(booking.checkIn) : new Date(),
          to: booking ? new Date(booking.checkOut) : new Date(),
      },
      status: booking?.status || BookingStatus.UPCOMING
    },
  });
  
  function onSubmit(values: z.infer<typeof formSchema>) {
     try {
        const bookingData = {
            guestName: values.guestName,
            propertyId: values.propertyId,
            checkIn: values.dates.from.toISOString(),
            checkOut: values.dates.to.toISOString(),
            status: values.status,
        }
        if(booking) {
            updateBooking(booking.id, bookingData);
            toast({
                title: 'Success',
                description: 'Booking updated successfully.',
            });
        } else {
            addBooking(bookingData);
            toast({
                title: 'Success',
                description: 'Booking created successfully.',
            });
        }
        if(onFinished) onFinished();

    } catch (error) {
        toast({
            title: 'Error',
            description: `Failed to ${booking ? 'update' : 'create'} booking.`,
            variant: 'destructive'
        })
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="guestName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Guest Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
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
          name="dates"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Check-in / Check-out</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    id="date"
                    variant={"outline"}
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !field.value.from && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {field.value?.from ? (
                      field.value.to ? (
                        <>
                          {format(field.value.from, "LLL dd, y")} -{" "}
                          {format(field.value.to, "LLL dd, y")}
                        </>
                      ) : (
                        format(field.value.from, "LLL dd, y")
                      )
                    ) : (
                      <span>Pick a date range</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={field.value.from}
                    selected={field.value}
                    onSelect={field.onChange as (range: DateRange | undefined) => void}
                    numberOfMonths={2}
                  />
                </PopoverContent>
              </Popover>
               <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="status"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Status</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a status" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.values(BookingStatus).map((status) => (
                    <SelectItem key={status} value={status}>{status.charAt(0) + status.slice(1).toLowerCase()}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2 pt-4">
            <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save Booking'}
            </Button>
        </div>
      </form>
    </Form>
  );
}
