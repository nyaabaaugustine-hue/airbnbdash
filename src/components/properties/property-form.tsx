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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Property } from '@prisma/client';
import { DialogClose } from '../ui/dialog';
import { useData } from '@/contexts/data-context';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  location: z.string().min(2, 'Location must be at least 2 characters.'),
  description: z.string().optional(),
});

type PropertyFormProps = {
    property?: Property;
    onFinished?: () => void;
}

export function PropertyForm({ property, onFinished }: PropertyFormProps) {
  const { toast } = useToast();
  const { addProperty, updateProperty } = useData();
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: property?.name || '',
      location: property?.location || '',
      description: property?.description || '',
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    try {
        if(property) {
            updateProperty(property.id, values);
            toast({
                title: 'Success',
                description: 'Property updated successfully.',
            });
        } else {
            addProperty(values);
            toast({
                title: 'Success',
                description: 'Property created successfully.',
            });
        }
        if(onFinished) onFinished();

    } catch (error) {
        toast({
            title: 'Error',
            description: `Failed to ${property ? 'update' : 'create'} property.`,
            variant: 'destructive'
        })
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. East Legon Luxury Apartment" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="location"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Location</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Accra, Ghana" {...field} />
              </FormControl>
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
                <Textarea placeholder="A short description of the property..." {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="flex justify-end gap-2">
            <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? 'Saving...' : 'Save'}
            </Button>
        </div>
      </form>
    </Form>
  );
}
