import { Property, Transaction } from '@prisma/client';

export type TransactionWithProperty = Transaction & { property: Property };

export type MonthlyPerformance = {
    month: string;
    income: number;
    expenses: number;
}

export type PropertyPerformance = {
    id: string;
    name: string;
    netProfit: number;
}

export type ReportData = {
    propertyId: string;
    propertyName: string;
    totalIncome: number;
    totalExpenses: number;
    netProfit: number;
};
