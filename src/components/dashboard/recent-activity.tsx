'use client';

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DollarSign, CheckSquare, CalendarPlus, Activity } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '../ui/badge';

type ActivityItem = {
    id: string;
    type: 'transaction' | 'booking' | 'task';
    date: Date;
    text: string;
}

const badgeMap: Record<ActivityItem['type'], React.ReactNode> = {
    transaction: <Badge variant="secondary">Finance</Badge>,
    booking: <Badge variant="default">Booking</Badge>,
    task: <Badge variant="outline">Task</Badge>,
}

export default function RecentActivity({ activities }: { activities: ActivityItem[] }) {
    return (
        <Card className="col-span-7">
            <CardHeader>
                <CardTitle className="flex items-center">
                    <Activity className="mr-2 h-5 w-5" />
                    Recent Activity
                </CardTitle>
                <CardDescription>A log of recent events across your properties for the selected period.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[400px]">
                    <div className="space-y-6">
                        {activities.length > 0 ? activities.map((activity) => (
                            <div key={activity.id} className="flex items-start gap-4">
                                <div className="flex-shrink-0 pt-1">
                                    {badgeMap[activity.type]}
                                </div>
                                <div className="flex-grow">
                                    <p className="text-sm font-medium">{activity.text}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(activity.date), { addSuffix: true })}
                                    </p>
                                </div>
                            </div>
                        )) : <p className="text-center text-muted-foreground pt-8">No recent activity for this period.</p>}
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    )
}
