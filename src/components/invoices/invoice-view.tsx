'use client';
import { InvoiceWithProperty } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '../ui/card';
import { Separator } from '../ui/separator';
import { format } from 'date-fns';
import { formatCurrency } from '@/lib/utils';
import { Button } from '../ui/button';
import { Printer, Landmark } from 'lucide-react';
import { useAuth } from '@/contexts/auth-context';

export function InvoiceView({ invoice }: { invoice: InvoiceWithProperty }) {
    const { user } = useAuth();
    const handlePrint = () => {
        const printContents = document.getElementById('invoice-print-area')?.innerHTML;
        const originalContents = document.body.innerHTML;
        if (printContents) {
            document.body.innerHTML = printContents;
            window.print();
            document.body.innerHTML = originalContents;
            window.location.reload();
        }
    };
  return (
    <div className="bg-background">
        <div id="invoice-print-area" className="p-8">
            <style type="text/css" media="print">
                {`
                @page { size: auto;  margin: 0mm; }
                body { background-color: #fff; }
                .no-print { display: none; }
                `}
            </style>
            <header className="flex justify-between items-start mb-8">
                <div>
                    <div className="flex items-center gap-2 mb-2">
                         <Landmark className="h-8 w-8 text-primary" />
                         <h1 className="text-2xl font-bold">StayLedger</h1>
                    </div>
                    <p className="text-muted-foreground">{user?.username}</p>
                </div>
                <div className="text-right">
                    <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-200">INVOICE</h2>
                    <p className="text-muted-foreground">{invoice.invoiceNumber}</p>
                </div>
            </header>
            <section className="flex justify-between mb-8">
                <div>
                    <h3 className="font-semibold mb-1">Bill To:</h3>
                    <p>{invoice.guestName}</p>
                    <p>{invoice.property?.name}</p>
                    <p>{invoice.property?.location}</p>
                </div>
                <div className="text-right">
                    <p><span className="font-semibold">Issue Date:</span> {format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</p>
                    <p><span className="font-semibold">Due Date:</span> {format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</p>
                </div>
            </section>
            <section>
                 <Card>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="p-3 text-left font-semibold">Description</th>
                                        <th className="p-3 text-center font-semibold">Qty</th>
                                        <th className="p-3 text-right font-semibold">Unit Price</th>
                                        <th className="p-3 text-right font-semibold">Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoice.items.map(item => (
                                        <tr key={item.id} className="border-b">
                                            <td className="p-3">{item.description}</td>
                                            <td className="p-3 text-center">{item.quantity}</td>
                                            <td className="p-3 text-right">{formatCurrency(item.unitPrice)}</td>
                                            <td className="p-3 text-right">{formatCurrency(item.quantity * item.unitPrice)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </section>
            <section className="flex justify-end mt-8">
                <div className="w-full max-w-xs">
                    <div className="flex justify-between py-2">
                        <span className="font-semibold">Subtotal:</span>
                        <span>{formatCurrency(invoice.totalAmount)}</span>
                    </div>
                     <div className="flex justify-between py-2">
                        <span className="font-semibold">Tax (0%):</span>
                        <span>{formatCurrency(0)}</span>
                    </div>
                    <Separator className="my-2"/>
                    <div className="flex justify-between py-2 text-lg font-bold">
                        <span>Total:</span>
                        <span>{formatCurrency(invoice.totalAmount)}</span>
                    </div>
                </div>
            </section>
            {invoice.notes && (
                 <footer className="mt-12 pt-4 border-t">
                    <h4 className="font-semibold mb-2">Notes:</h4>
                    <p className="text-sm text-muted-foreground">{invoice.notes}</p>
                </footer>
            )}
        </div>
        <div className="p-4 bg-muted/50 border-t flex justify-end no-print">
            <Button onClick={handlePrint}>
                <Printer className="mr-2 h-4 w-4" /> Print / Save as PDF
            </Button>
        </div>
    </div>
  );
}
