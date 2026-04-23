import { Property, Transaction, Task } from '@prisma/client';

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

export type Booking = {
    id: string;
    propertyId: string;
    guestName: string;
    checkIn: string;
    checkOut: string;
}

export type TaskWithProperty = Task & { property: Property };
