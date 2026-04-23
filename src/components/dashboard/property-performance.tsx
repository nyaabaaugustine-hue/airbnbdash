import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { PropertyPerformance as PropertyPerformanceType } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface PropertyPerformanceProps {
  properties: PropertyPerformanceType[];
}

export default function PropertyPerformance({ properties }: PropertyPerformanceProps) {
    if (properties.length === 0) {
        return <p className="text-muted-foreground text-center pt-8">No property data available.</p>;
    }
  const maxProfit = Math.max(...properties.map(p => Math.abs(p.netProfit)), 0);

  return (
    <ScrollArea className="h-[350px]">
        <div className="space-y-6">
        {properties.map((property) => {
            const progressValue = maxProfit > 0 ? (property.netProfit / maxProfit) * 100 : 0;
            return (
            <div key={property.id} className="space-y-2">
                <div className="flex justify-between items-center">
                    <p className="font-medium">{property.name}</p>
                    <p className={cn(`font-semibold`, property.netProfit >= 0 ? 'text-success' : 'text-destructive')}>
                        {formatCurrency(property.netProfit)}
                    </p>
                </div>
                <Progress 
                    value={Math.abs(progressValue)}
                    indicatorClassName={cn(property.netProfit >= 0 ? 'bg-success' : 'bg-destructive')}
                />
            </div>
            );
        })}
        </div>
    </ScrollArea>
  );
}
