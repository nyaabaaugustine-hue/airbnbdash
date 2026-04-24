import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { Booking, BookingStatus, Invoice, InvoiceStatus } from "./types";
import { isAfter, isBefore, isEqual } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
};

export const getBookingStatus = (booking: Booking): BookingStatus => {
    const now = new Date();
    const checkIn = new Date(booking.checkIn);
    const checkOut = new Date(booking.checkOut);

    if (booking.status === BookingStatus.CANCELED) {
        return BookingStatus.CANCELED;
    }
    if (isAfter(now, checkOut)) {
        return BookingStatus.COMPLETED;
    }
    if ((isAfter(now, checkIn) || isEqual(now, checkIn)) && (isBefore(now, checkOut) || isEqual(now, checkOut))) {
        return BookingStatus.ACTIVE;
    }
    if (isBefore(now, checkIn)) {
        return BookingStatus.UPCOMING;
    }

    return booking.status; // Fallback
};

export const getInvoiceStatus = (invoice: Invoice): InvoiceStatus => {
    const now = new Date();
    const dueDate = new Date(invoice.dueDate);
    now.setHours(0,0,0,0); // Compare dates only
    
    if (invoice.status === InvoiceStatus.PAID || invoice.status === InvoiceStatus.DRAFT) {
        return invoice.status;
    }
    
    if (isAfter(now, dueDate)) {
        return InvoiceStatus.OVERDUE;
    }

    return invoice.status; // Sent
};
