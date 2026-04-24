'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { mockBookings, mockInvoices, mockProperties, mockTasks, mockTransactions } from '@/lib/mock-data';
import { Property, Transaction, Task, Booking, BookingWithProperty, TaskStatus, Invoice, InvoiceWithProperty, InvoiceStatus } from '@/lib/types';
import { getBookingStatus, getInvoiceStatus } from '@/lib/utils';

type DataContextType = {
  properties: Property[];
  transactions: any[]; // Using any to avoid conflict with local type
  tasks: any[];
  bookings: BookingWithProperty[];
  invoices: InvoiceWithProperty[];
  addProperty: (property: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  updateProperty: (id: string, data: Partial<Property>) => void;
  deleteProperty: (id: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  deleteTransaction: (id: string) => void;
  addBooking: (booking: Omit<Booking, 'id'>) => void;
  updateBooking: (id: string, data: Partial<Omit<Booking, 'id'>>) => void;
  deleteBooking: (id: string) => void;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => void;
  updateTask: (id: string, data: Partial<Task>) => void;
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber' | 'status'>) => void;
  updateInvoice: (id: string, data: Partial<Omit<Invoice, 'id' | 'invoiceNumber'>>) => void;
  deleteInvoice: (id: string) => void;
};

const DataContext = createContext<DataContextType | undefined>(undefined);

function useSafeLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [isClient, setIsClient] = useState(false);
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key “${key}”:`, error);
      return initialValue;
    }
  });

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    if (typeof window === 'undefined') {
      console.warn(`Tried setting localStorage key “${key}” even though environment is not a client`);
      return;
    }
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key “${key}”:`, error);
    }
  }, [key, storedValue]);
  
  useEffect(() => {
    if (isClient && typeof window !== 'undefined') {
       try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error(`Error reading localStorage key “${key}”:`, error);
      }
    }
  }, [isClient, key]);


  return [storedValue, setValue];
}


export function DataProvider({ children }: { children: ReactNode }) {
  const [properties, setProperties] = useSafeLocalStorage<Property[]>('properties', []);
  const [transactions, setTransactions] = useSafeLocalStorage<Transaction[]>('transactions', []);
  const [tasks, setTasks] = useSafeLocalStorage<Task[]>('tasks', []);
  const [bookings, setBookings] = useSafeLocalStorage<Booking[]>('bookings', []);
  const [invoices, setInvoices] = useSafeLocalStorage<Invoice[]>('invoices', []);
  const [isInitialized, setIsInitialized] = useSafeLocalStorage('db_initialized', false);


  useEffect(() => {
    if (isInitialized === false) {
      setProperties(mockProperties);
      setTransactions(mockTransactions);
      setTasks(mockTasks);
      setBookings(mockBookings);
      setInvoices(mockInvoices);
      setIsInitialized(true);
    }
  }, [isInitialized, setProperties, setTransactions, setTasks, setBookings, setInvoices, setIsInitialized]);

  const addProperty = (propertyData: Omit<Property, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    const newProperty: Property = {
      ...propertyData,
      id: crypto.randomUUID(),
      userId: 'mock-user-id',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setProperties([...properties, newProperty]);
  };
  
  const updateProperty = (id: string, data: Partial<Property>) => {
    setProperties(
      properties.map((p) => (p.id === id ? { ...p, ...data, updatedAt: new Date() } : p))
    );
  };
  
  const deleteProperty = (id: string) => {
    setProperties(properties.filter((p) => p.id !== id));
    // Also delete associated transactions, tasks, etc.
    setTransactions(transactions.filter(t => t.propertyId !== id));
    setTasks(tasks.filter(t => t.propertyId !== id));
    setBookings(bookings.filter(b => b.propertyId !== id));
  };
  
  const addTransaction = (transactionData: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    const newTransaction: Transaction = {
      ...transactionData,
      id: crypto.randomUUID(),
      userId: 'mock-user-id',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setTransactions([newTransaction, ...transactions]);
  };
  
  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  const addBooking = (bookingData: Omit<Booking, 'id'>) => {
    const newBooking: Booking = {
        ...bookingData,
        id: crypto.randomUUID(),
    };
    setBookings([newBooking, ...bookings]);
  };

  const updateBooking = (id: string, data: Partial<Omit<Booking, 'id'>>) => {
      setBookings(
          bookings.map((b) => (b.id === id ? { ...b, ...data } : b))
      );
  };

  const deleteBooking = (id: string) => {
      setBookings(bookings.filter((b) => b.id !== id));
  };

  const addTask = (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt' | 'userId'>) => {
    const newTask: Task = {
      ...taskData,
      id: crypto.randomUUID(),
      userId: 'mock-user-id',
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setTasks([newTask, ...tasks]);
  };
  
  const updateTask = (id: string, data: Partial<Task>) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, ...data, updatedAt: new Date() } : t))
    );
  };

  const getNextInvoiceNumber = () => {
    if (invoices.length === 0) return 'INV-2024-001';
    const lastInvoiceNumber = invoices
      .map(i => i.invoiceNumber)
      .sort()
      .pop() || 'INV-2024-000';
    const lastNum = parseInt(lastInvoiceNumber.split('-')[2], 10);
    const newNum = (lastNum + 1).toString().padStart(3, '0');
    return `INV-2024-${newNum}`;
  };

  const addInvoice = (invoiceData: Omit<Invoice, 'id' | 'invoiceNumber' | 'status'>) => {
    const newInvoice: Invoice = {
      ...invoiceData,
      id: crypto.randomUUID(),
      invoiceNumber: getNextInvoiceNumber(),
      status: InvoiceStatus.DRAFT,
      items: invoiceData.items.map(item => ({...item, id: crypto.randomUUID()}))
    };
    setInvoices([newInvoice, ...invoices]);
  };

  const updateInvoice = (id: string, data: Partial<Omit<Invoice, 'id' | 'invoiceNumber'>>) => {
    setInvoices(
      invoices.map((i) => (i.id === id ? { ...i, ...data } : i))
    );
  };

  const deleteInvoice = (id: string) => {
    setInvoices(invoices.filter((i) => i.id !== id));
  };
  

  const value = {
    properties,
    transactions: transactions.map(t => ({...t, property: properties.find(p => p.id === t.propertyId)})),
    tasks: tasks.map(t => ({...t, property: properties.find(p => p.id === t.propertyId)})),
    bookings: bookings.map(b => ({
      ...b,
      status: b.status || getBookingStatus(b), // Recalculate status or use stored one
      property: properties.find(p => p.id === b.propertyId)
    })).sort((a,b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime()),
    invoices: invoices.map(i => {
      const totalAmount = i.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);
      return {
        ...i,
        totalAmount,
        status: getInvoiceStatus(i),
        property: properties.find(p => p.id === i.propertyId)
      }
    }).sort((a,b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime()),
    addProperty,
    updateProperty,
    deleteProperty,
    addTransaction,
    deleteTransaction,
    addBooking,
    updateBooking,
    deleteBooking,
    addTask,
    updateTask,
    addInvoice,
    updateInvoice,
    deleteInvoice,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
