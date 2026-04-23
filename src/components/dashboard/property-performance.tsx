import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { PropertyPerformance as PropertyPerformanceType } from '@/lib/types';

interface PropertyPerformanceProps {
  properties: PropertyPerformanceType[];
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

export default function PropertyPerformance({ properties }: PropertyPerformanceProps) {
    if (properties.length === 0) {
        return <p className="text-muted-foreground text-center">No property data available.</p>;
    }
  const maxProfit = Math.max(...properties.map(p => p.netProfit), 0);

  return (
    <ScrollArea className="h-[350px]">
        <div className="space-y-6">
        {properties.map((property) => {
            const progressValue = maxProfit > 0 ? (property.netProfit / maxProfit) * 100 : 0;
            return (
            <div key={property.id} className="space-y-2">
                <div className="flex justify-between items-center">
                    <p className="font-medium">{property.name}</p>
                    <p className={`font-semibold ${property.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(property.netProfit)}
                    </p>
                </div>
                <Progress value={Math.max(0, progressValue)} />
            </div>
            );
        })}
        </div>
    </ScrollArea>
  );
}
