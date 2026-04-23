'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  location: z.string().min(2, 'Location must be at least 2 characters.'),
  description: z.string().optional(),
});

async function getUserId() {
  const { userId: clerkId } = auth();
  if (!clerkId) throw new Error('User not authenticated');

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) throw new Error('User not found in DB');

  return user.id;
}

export async function createProperty(values: z.infer<typeof formSchema>) {
  const userId = await getUserId();
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    throw new Error('Invalid fields');
  }

  await db.property.create({
    data: {
      userId,
      ...validatedFields.data,
    },
  });

  revalidatePath('/properties');
  revalidatePath('/dashboard');
}

export async function updateProperty(id: string, values: z.infer<typeof formSchema>) {
    const userId = await getUserId();
    const validatedFields = formSchema.safeParse(values);
  
    if (!validatedFields.success) {
      throw new Error('Invalid fields');
    }

    const property = await db.property.findFirst({
        where: { id, userId }
    });

    if(!property) {
        throw new Error('Property not found');
    }
  
    await db.property.update({
        where: { id },
        data: {
            ...validatedFields.data
        }
    });
  
    revalidatePath('/properties');
    revalidatePath('/dashboard');
  }

export async function getProperties() {
  const userId = await getUserId();
  const properties = await db.property.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
  return properties;
}

export async function deleteProperty(id: string) {
    const userId = await getUserId();
    const property = await db.property.findFirst({
        where: { id, userId }
    });

    if(!property) {
        throw new Error('Property not found');
    }

    await db.property.delete({
        where: { id }
    });

    revalidatePath('/properties');
    revalidatePath('/dashboard');
}
