'use server';

import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import { z } from 'zod';
import { TransactionType } from '@prisma/client';
import { suggestExpenseCategory } from '@/ai/flows/suggest-expense-category';

const formSchema = z.object({
  type: z.nativeEnum(TransactionType),
  propertyId: z.string().min(1, 'Please select a property.'),
  amount: z.coerce.number().min(0.01, 'Amount must be greater than 0.'),
  date: z.date(),
  category: z.string().min(1, 'Please select a category.'),
  description: z.string().min(2, 'Description must be at least 2 characters.'),
});

async function getUserId() {
  const { userId: clerkId } = auth();
  if (!clerkId) throw new Error('User not authenticated');

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) throw new Error('User not found in DB');

  return user.id;
}

export async function createTransaction(values: z.infer<typeof formSchema>) {
  const userId = await getUserId();
  const validatedFields = formSchema.safeParse(values);

  if (!validatedFields.success) {
    throw new Error('Invalid fields');
  }

  await db.transaction.create({
    data: {
      userId,
      ...validatedFields.data,
    },
  });

  revalidatePath('/transactions');
  revalidatePath('/dashboard');
  revalidatePath('/reports');
}

export async function getTransactions() {
  const userId = await getUserId();
  const transactions = await db.transaction.findMany({
    where: { userId },
    include: {
      property: true,
    },
    orderBy: { date: 'desc' },
  });
  return transactions;
}

export async function getCategorySuggestion(transactionDescription: string) {
    if(!transactionDescription) return null;
    
    try {
        const result = await suggestExpenseCategory({ transactionDescription });
        return result.category;
    } catch (error) {
        console.error('AI suggestion failed:', error);
        return null;
    }
}
