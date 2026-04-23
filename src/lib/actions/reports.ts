'use server';

import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import { TransactionType } from '@prisma/client';
import type { ReportData } from '@/lib/types';

async function getUserId() {
  const { userId: clerkId } = auth();
  if (!clerkId) throw new Error('User not authenticated');

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) throw new Error('User not found in DB');

  return user.id;
}

export async function getReportData(): Promise<ReportData[]> {
    const userId = await getUserId();
  
    const properties = await db.property.findMany({
      where: { userId },
      include: {
        transactions: true,
      },
    });
  
    const reportData = properties.map(property => {
      const totalIncome = property.transactions
        .filter(t => t.type === TransactionType.INCOME)
        .reduce((sum, t) => sum + t.amount, 0);
  
      const totalExpenses = property.transactions
        .filter(t => t.type === TransactionType.EXPENSE)
        .reduce((sum, t) => sum + t.amount, 0);
  
      const netProfit = totalIncome - totalExpenses;
  
      return {
        propertyId: property.id,
        propertyName: property.name,
        totalIncome,
        totalExpenses,
        netProfit,
      };
    });
  
    return reportData;
  }
