import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Users } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { DataTable, type TableColumn } from '../../components/ui/Table';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchManagerPatients } from '../../services/user.service';
import { useDataSource } from '../../context/DataSourceContext';
import { filterMockPatients } from '../../data/mockDashboardData';
import type { PatientDirectoryItem } from '../../types/index';

export function ManagerPatientsPage() {
  const [search, setSearch] = useState('');
  const { isMock } = useDataSource();

  const {
    data,
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['manager-patients', search],
    queryFn: () => fetchManagerPatients({ search, limit: 50 }),
    enabled: !isMock,
  });

  const patients = isMock ? filterMockPatients(search) : data?.patients || [];
  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  const columns: TableColumn<PatientDirectoryItem>[] = [
    {
      key: 'name',
      header: 'Patient',
      render: (row) => (
        <div>
          <p className="font-semibold text-slate-900">{row.name}</p>
          <p className="text-xs text-slate-500">{row.email}</p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Contact Phone',
      render: (row) => <span className="text-slate-700">{row.phone || '—'}</span>,
    },
    {
      key: 'appointments',
      header: 'Bookings',
      align: 'right',
      render: (row) => (
        <span className="font-semibold text-slate-900 tabular-nums">{row.appointmentCount}</span>
      ),
    },
    {
      key: 'joined',
      header: 'Registered',
      render: (row) => (
        <span className="text-xs text-slate-600 tabular-nums">
          {new Date(row.createdAt).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <StatusBadge status={row.accountStatus} />,
    },
  ];

  return (
    <AppShellLayout
      title="Patient Directory"
      breadcrumb="Hospital Administration / Patients"
    >
      <div className="space-y-5">
        <Card>
          <div className="relative max-w-md">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patients by name or email..."
              aria-label="Search patients"
              className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900"
            />
          </div>
        </Card>

        {isLoading ? (
          <Card>
            <SkeletonRows rows={5} />
          </Card>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : (
          <DataTable
            columns={columns}
            data={patients}
            keyExtractor={(row) => row.id}
            emptyState={
              <EmptyState
                icon={Users}
                title="No registered patients found"
                description="Patients who register via the patient portal will appear here."
              />
            }
          />
        )}
      </div>
    </AppShellLayout>
  );
}
