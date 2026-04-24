'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { mockBookings, mockProperties, mockTasks, mockTransactions } from '@/lib/mock-data';
import { Property, Transaction, Task, Booking, BookingWithProperty, TaskStatus } from '@/lib/types';
import { getBookingStatus } from '@/lib/utils';

type DataContextType = {
  properties: Property[];
  transactions: any[]; // Using any to avoid conflict with local type
  tasks: any[];
  bookings: BookingWithProperty[];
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
};

const DataContext = createContext<DataContextType | undefined>(undefined);

function useSafeLocalStorage<T>(key: string, initialValue: T): [T, (value: T | ((val: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState(initialValue);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient) {
      try {
        const item = window.localStorage.getItem(key);
        if (item) {
          setStoredValue(JSON.parse(item));
        }
      } catch (error) {
        console.error(`Error reading localStorage key “${key}”:`, error);
      }
    }
  }, [key, isClient]);

  const setValue = useCallback((value: T | ((val: T) => T)) => {
    if (!isClient) return;
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key “${key}”:`, error);
    }
  }, [isClient, key, storedValue]);

  useEffect(() => {
    if (!isClient) return;
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === key && e.newValue) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.error(`Error parsing storage change for key “${key}”:`, error);
        }
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [isClient, key]);

  return [storedValue, setValue];
}


export function DataProvider({ children }: { children: ReactNode }) {
  const [properties, setProperties] = useSafeLocalStorage<Property[]>('properties', []);
  const [transactions, setTransactions] = useSafeLocalStorage<Transaction[]>('transactions', []);
  const [tasks, setTasks] = useSafeLocalStorage<Task[]>('tasks', []);
  const [bookings, setBookings] = useSafeLocalStorage<Booking[]>('bookings', []);
  const [isInitialized, setIsInitialized] = useSafeLocalStorage('db_initialized', false);


  useEffect(() => {
    if (isInitialized === false) {
      setProperties(mockProperties);
      setTransactions(mockTransactions);
      setTasks(mockTasks);
      setBookings(mockBookings);
      setIsInitialized(true);
    }
  }, [isInitialized, setProperties, setTransactions, setTasks, setBookings, setIsInitialized]);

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
  

  const value = {
    properties,
    transactions: transactions.map(t => ({...t, property: properties.find(p => p.id === t.propertyId)})),
    tasks: tasks.map(t => ({...t, property: properties.find(p => p.id === t.propertyId)})),
    bookings: bookings.map(b => ({
      ...b,
      status: b.status || getBookingStatus(b), // Recalculate status or use stored one
      property: properties.find(p => p.id === b.propertyId)
    })).sort((a,b) => new Date(b.checkIn).getTime() - new Date(a.checkIn).getTime()),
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
