// Enums that were previously in Prisma schema
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

// Model types that were previously in Prisma schema
export type Property = {
  id: string;
  name: string;
  location: string;
  description: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Transaction = {
  id: string;
  propertyId: string;
  type: TransactionType;
  amount: number;
  date: Date;
  category: string;
  description: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Task = {
  id: string;
  propertyId: string;
  title: string;
  description: string;
  dueDate: Date;
  status: TaskStatus;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
};

export type Booking = {
  id: string;
  propertyId: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
};

// Extended types for client-side use
export type TransactionWithProperty = Transaction & { property: Property };

export type TaskWithProperty = Task & { property: Property };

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