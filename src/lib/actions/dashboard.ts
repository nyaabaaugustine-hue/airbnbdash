'use server';

import { db } from '@/lib/db';
import { auth } from '@clerk/nextjs/server';
import { TransactionType } from '@prisma/client';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';

async function getUserId() {
  const { userId: clerkId } = auth();
  if (!clerkId) throw new Error('User not authenticated');

  const user = await db.user.findUnique({ where: { clerkId } });
  if (!user) throw new Error('User not found in DB');

  return user.id;
}

export async function getDashboardStats() {
  const userId = await getUserId();

  const transactions = await db.transaction.findMany({
    where: { userId },
    include: { property: true },
  });

  const totalIncome = transactions
    .filter((t) => t.type === TransactionType.INCOME)
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === TransactionType.EXPENSE)
    .reduce((sum, t) => sum + t.amount, 0);

  const netProfit = totalIncome - totalExpenses;

  // Monthly Performance for the last 6 months
  const monthlyPerformance = [];
  for (let i = 5; i >= 0; i--) {
    const date = subMonths(new Date(), i);
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);

    const monthIncome = transactions
      .filter(
        (t) =>
          t.type === TransactionType.INCOME &&
          t.date >= monthStart &&
          t.date <= monthEnd
      )
      .reduce((sum, t) => sum + t.amount, 0);

    const monthExpenses = transactions
      .filter(
        (t) =>
          t.type === TransactionType.EXPENSE &&
          t.date >= monthStart &&
          t.date <= monthEnd
      )
      .reduce((sum, t) => sum + t.amount, 0);
      
    monthlyPerformance.push({
      month: format(monthStart, 'MMM'),
      income: monthIncome,
      expenses: monthExpenses,
    });
  }

  // Property Performance
  const propertyPerformance = [];
  const properties = await db.property.findMany({ where: { userId } });

  for (const property of properties) {
    const propertyIncome = transactions
      .filter((t) => t.propertyId === property.id && t.type === TransactionType.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);

    const propertyExpenses = transactions
      .filter((t) => t.propertyId === property.id && t.type === TransactionType.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);

    propertyPerformance.push({
      id: property.id,
      name: property.name,
      netProfit: propertyIncome - propertyExpenses,
    });
  }

  return {
    totalIncome,
    totalExpenses,
    netProfit,
    monthlyPerformance,
    propertyPerformance: propertyPerformance.sort((a, b) => b.netProfit - a.netProfit),
  };
}
