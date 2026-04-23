import { getReportData } from '@/lib/actions/reports';
import { ReportTable } from '@/components/reports/report-table';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

export default async function ReportsPage() {
    const reportData = await getReportData();

  return (
    <div>
      <div className="flex items-center justify-between space-y-2 mb-4">
        <h2 className="text-3xl font-bold tracking-tight">Reports</h2>
        <Button disabled>
            <Download className="mr-2 h-4 w-4" /> Export to CSV
        </Button>
      </div>
      <p className="text-muted-foreground mb-4">
        Here is a summary of your financial performance per property.
      </p>
      <ReportTable data={reportData} />
    </div>
  );
}
