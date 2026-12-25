import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchManagerDoctors } from '../../services/user.service';
import {
  downloadAppointmentsCsv,
  fetchAppointmentsReport,
} from '../../services/report.service';
import { useDataSource } from '../../context/DataSourceContext';
import { useToast } from '../../context/ToastContext';
import {
  buildMockAppointmentsReport,
  downloadMockAppointmentsCsv,
} from '../../data/mockDashboardData';

const STATUS_OPTIONS = ['all', 'Pending', 'Approved', 'Completed', 'Cancelled', 'Rejected', 'No-show'];

export function ManagerReportsPage() {
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [doctorId, setDoctorId] = useState('all');
  const [status, setStatus] = useState('all');
  const [isExporting, setIsExporting] = useState(false);

  const { isMock, mockDoctors, mockAppointments } = useDataSource();
  const { showToast } = useToast();

  const { data: liveDoctors = [] } = useQuery({
    queryKey: ['manager-doctors', 'reports'],
    queryFn: () => fetchManagerDoctors(),
    enabled: !isMock,
  });

  const doctors = isMock ? mockDoctors : liveDoctors;

  const {
    data: liveReport,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['reports', 'appointments', dateFrom, dateTo, doctorId, status],
    queryFn: () =>
      fetchAppointmentsReport({
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        doctorId,
        status,
      }),
    enabled: !isMock,
  });

  const report = isMock
    ? buildMockAppointmentsReport(mockAppointments, {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        doctorId,
        status,
      })
    : liveReport;
  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (isMock && report) {
        downloadMockAppointmentsCsv(report);
        showToast({
          variant: 'success',
          title: 'CSV exported (Mock)',
          description: 'Sample appointment report downloaded.',
        });
        return;
      }
      await downloadAppointmentsCsv({
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        doctorId,
        status,
      });
      showToast({
        variant: 'success',
        title: 'CSV exported',
        description: 'Filtered appointment report downloaded.',
      });
    } catch {
      showToast({
        variant: 'error',
        title: 'Export failed',
        description: 'Could not generate CSV file.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const maxDailyCount = Math.max(
    1,
    ...(report?.dailyTotals.map((d) => d.count) || [1])
  );

  return (
    <AppShellLayout
      title="Operational Reports"
      breadcrumb="Clinic Administration / Reports"
      actions={
        <Button size="sm" onClick={handleExport} isLoading={isExporting}>
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Export CSV</span>
        </Button>
      }
    >
      <div className="space-y-6">
        <Card>
          <div className="grid gap-3 md:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">From Date</label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">To Date</label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 tabular-nums"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Physician</label>
              <select
                value={doctorId}
                onChange={(e) => setDoctorId(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="all">All physicians</option>
                {doctors.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-600">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st === 'all' ? 'All statuses' : st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Card>

        {isLoading ? (
          <Card>
            <SkeletonRows rows={6} />
          </Card>
        ) : isError || !report ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <>
            <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Total', value: report.summary.total },
                { label: 'Completed', value: report.summary.Completed },
                { label: 'Approved', value: report.summary.Approved },
                { label: 'Pending', value: report.summary.Pending },
                { label: 'Cancelled', value: report.summary.Cancelled },
                { label: 'No-show', value: report.summary['No-show'] },
              ].map((stat) => (
                <Card key={stat.label}>
                  <p className="text-xs font-medium text-slate-500">{stat.label}</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-950 tabular-nums">
                    {stat.value}
                  </p>
                </Card>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card
                title="Daily Appointment Volume"
                description="Consultations grouped by clinic date"
              >
                {report.dailyTotals.length === 0 ? (
                  <EmptyState
                    icon={BarChart3}
                    title="No appointments in selected range"
                    description="Adjust your filters to view daily consultation trends."
                  />
                ) : (
                  <div className="space-y-2.5">
                    {report.dailyTotals.map((day) => (
                      <div key={day.date} className="flex items-center gap-3 text-xs">
                        <span className="w-24 shrink-0 font-mono text-slate-700 tabular-nums">
                          {day.date}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-sky-700"
                            style={{ width: `${Math.round((day.count / maxDailyCount) * 100)}%` }}
                          />
                        </div>
                        <span className="w-8 text-right font-semibold text-slate-900 tabular-nums">
                          {day.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card
                title="Outcomes by Physician"
                description="Completed, cancelled, rejected, and missed appointments"
              >
                {report.byDoctor.length === 0 ? (
                  <EmptyState
                    title="No physician breakdown available"
                    description="No appointments matched the selected filters."
                  />
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-500">
                          <th className="py-2 pr-2 font-semibold">Physician</th>
                          <th className="py-2 px-2 text-right font-semibold">Total</th>
                          <th className="py-2 px-2 text-right font-semibold">Done</th>
                          <th className="py-2 px-2 text-right font-semibold">Cancel</th>
                          <th className="py-2 pl-2 text-right font-semibold">No-show</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {report.byDoctor.map((doc) => (
                          <tr key={doc.doctorId}>
                            <td className="py-2 pr-2">
                              <p className="font-semibold text-slate-900">{doc.doctorName}</p>
                              <p className="text-slate-500">{doc.specialty}</p>
                            </td>
                            <td className="py-2 px-2 text-right font-semibold text-slate-900 tabular-nums">
                              {doc.total}
                            </td>
                            <td className="py-2 px-2 text-right text-emerald-700 tabular-nums">
                              {doc.completed}
                            </td>
                            <td className="py-2 px-2 text-right text-slate-600 tabular-nums">
                              {doc.cancelled}
                            </td>
                            <td className="py-2 pl-2 text-right text-rose-700 tabular-nums">
                              {doc.noShow}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </AppShellLayout>
  );
}
