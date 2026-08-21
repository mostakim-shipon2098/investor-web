import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Select } from '../../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Skeleton } from '../../components/ui/skeleton';
import { Label } from '../../components/ui/label';
import { adminService } from '../../services';
import { useToast } from '../../components/ui/toast';
import { REPORT_TYPE, EXPORT_FORMAT } from '../../constants';
import { FileText, Download, Calendar, Filter } from 'lucide-react';

export default function AdminReports() {
  const [reportType, setReportType] = useState(REPORT_TYPE.INVESTORS);
  const [format, setFormat] = useState(EXPORT_FORMAT.CSV);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [search, setSearch] = useState('');
  const { success, error: toastError } = useToast();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['adminReport', reportType, { startDate, endDate, search }],
    queryFn: () => adminService.getReport(reportType, {
      startDate,
      endDate,
      search,
    }),
    enabled: false,
  });

  const exportMutation = useMutation({
    mutationFn: () => adminService.exportReport(reportType, format, {
      startDate,
      endDate,
      search,
    }),
    onSuccess: (response) => {
      const blob = new Blob([response.data], { type: 'application/octet-stream' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${reportType}_report.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      success('Report exported successfully');
    },
    onError: (err) => {
      toastError(err.response?.data?.message || 'Failed to export report');
    },
  });

  const handleGenerate = () => {
    refetch();
  };

  const handleExport = () => {
    exportMutation.mutate();
  };

  const reportData = data?.data?.data || [];
  const columns = data?.data?.columns || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Reports</h1>
        <p className="text-gray-600 mt-1">Generate and export platform reports</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Report Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <Label htmlFor="reportType">Report Type</Label>
              <Select id="reportType" value={reportType} onChange={(e) => setReportType(e.target.value)}>
                <option value={REPORT_TYPE.INVESTORS}>Investors</option>
                <option value={REPORT_TYPE.PROJECTS}>Projects</option>
                <option value={REPORT_TYPE.INVESTMENTS}>Investments</option>
                <option value={REPORT_TYPE.PAYMENTS}>Payments</option>
                <option value={REPORT_TYPE.RETURNS}>Returns</option>
                <option value={REPORT_TYPE.SHARES}>Shares</option>
                <option value={REPORT_TYPE.KYC}>KYC</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="format">Export Format</Label>
              <Select id="format" value={format} onChange={(e) => setFormat(e.target.value)}>
                <option value={EXPORT_FORMAT.CSV}>CSV</option>
                <option value={EXPORT_FORMAT.EXCEL}>Excel</option>
                <option value={EXPORT_FORMAT.PDF}>PDF</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button onClick={handleGenerate} disabled={isLoading}>
              <FileText className="w-4 h-4 mr-2" />
              Generate Report
            </Button>
            <Button variant="outline" onClick={handleExport} disabled={exportMutation.isPending || !data}>
              <Download className="w-4 h-4 mr-2" />
              Export {format.toUpperCase()}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Report Results */}
      {isLoading ? (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between py-4 border-b">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div>
                      <Skeleton className="h-5 w-48 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-20" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : error ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-danger-600">Failed to generate report. Please try again.</p>
          </CardContent>
        </Card>
      ) : data && reportData.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Report Results ({reportData.length} records)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    {columns.map((col) => (
                      <th key={col} className="text-left p-4 font-medium text-gray-500">
                        {col.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((row, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      {columns.map((col) => (
                        <td key={col} className="p-4 text-sm text-gray-600">
                          {row[col]?.toString() || 'N/A'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      ) : data && reportData.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No data found</h3>
            <p className="text-gray-500">Try adjusting your filters or generate a different report.</p>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
