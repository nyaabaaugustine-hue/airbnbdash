// Enums
export enum TransactionType {
  INCOME = 'INCOME',
  EXPENSE = 'EXPENSE',
}

export enum TaskStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
}

export enum TaskPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
}

export enum PropertyType {
  APARTMENT = 'APARTMENT',
  VILLA = 'VILLA',
  STUDIO = 'STUDIO',
}

export enum BookingStatus {
    UPCOMING = 'UPCOMING',
    ACTIVE = 'ACTIVE',
    COMPLETED = 'COMPLETED',
    CANCELED = 'CANCELED',
}

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
}

export const amenityOptions = [
    'Wi-Fi',
    'Pool',
    'Kitchen',
    'Free parking',
    'Air conditioning',
    'TV',
    'Balcony'
] as const;

export type Amenity = typeof amenityOptions[number];


// Model types
export type Property = {
  id: string;
  name: string;
  location: string;
  notes: string | null;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  propertyType: PropertyType;
  bedrooms: number;
  bathrooms: number;
  amenities: Amenity[];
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
  priority: TaskPriority;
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
  status: BookingStatus;
};

export type InvoiceItem = {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type Invoice = {
  id: string;
  invoiceNumber: string;
  propertyId: string;
  guestName: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  status: InvoiceStatus;
  notes?: string;
};

// Extended types for client-side use
export type TransactionWithProperty = Transaction & { property: Property };

export type TaskWithProperty = Task & { property: Property };

export type BookingWithProperty = Booking & { property?: Property };

export type InvoiceWithProperty = Invoice & { property?: Property, totalAmount: number };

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
