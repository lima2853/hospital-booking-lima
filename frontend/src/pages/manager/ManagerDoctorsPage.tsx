import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, Plus, Search, Stethoscope } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { ScheduleEditor } from '../../components/schedules/ScheduleEditor';
import {
  createDoctorByManager,
  fetchManagerDoctors,
  updateDoctorByManager,
} from '../../services/user.service';
import { updateDoctorSchedule } from '../../services/schedule.service';
import { useDataSource } from '../../context/DataSourceContext';
import { useToast } from '../../context/ToastContext';
import { filterMockDoctors } from '../../data/mockDashboardData';
import { ApiClientError } from '../../services/api';
import type { AccountStatus, ManagerDoctorItem } from '../../types/index';

export function ManagerDoctorsPage() {
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editDoctor, setEditDoctor] = useState<ManagerDoctorItem | null>(null);
  const [scheduleDoctor, setScheduleDoctor] = useState<ManagerDoctorItem | null>(null);

  // Create form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('DoctorPass123!');
  const [newSpecialty, setNewSpecialty] = useState('');
  const [newQualifications, setNewQualifications] = useState('');
  const [newExperience, setNewExperience] = useState('5');
  const [newDuration, setNewDuration] = useState('30');
  const [newBio, setNewBio] = useState('');

  // Edit form state
  const [editName, setEditName] = useState('');
  const [editSpecialty, setEditSpecialty] = useState('');
  const [editQualifications, setEditQualifications] = useState('');
  const [editExperience, setEditExperience] = useState('5');
  const [editDuration, setEditDuration] = useState('30');
  const [editAvailability, setEditAvailability] = useState<'available' | 'unavailable'>(
    'available'
  );
  const [editAccountStatus, setEditAccountStatus] = useState<AccountStatus>('active');
  const [editBio, setEditBio] = useState('');

  const queryClient = useQueryClient();
  const {
    isMock,
    mockDoctors,
    addMockDoctor,
    updateMockDoctor,
    updateMockDoctorSchedules,
  } = useDataSource();
  const { showToast } = useToast();

  const {
    data: liveDoctors = [],
    isLoading: liveLoading,
    isError: liveError,
    refetch,
  } = useQuery({
    queryKey: ['manager-doctors', search],
    queryFn: () => fetchManagerDoctors({ search }),
    enabled: !isMock,
  });

  const doctors = isMock ? filterMockDoctors(mockDoctors, search) : liveDoctors;
  const isLoading = isMock ? false : liveLoading;
  const isError = isMock ? false : liveError;

  const invalidateDoctorData = () => {
    void queryClient.invalidateQueries({ queryKey: ['manager-doctors'] });
    void queryClient.invalidateQueries({ queryKey: ['doctors'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const createMutation = useMutation({
    mutationFn: createDoctorByManager,
    onSuccess: (created) => {
      setCreateOpen(false);
      setNewName('');
      setNewEmail('');
      setNewSpecialty('');
      setNewQualifications('');
      setNewBio('');
      invalidateDoctorData();
      showToast({
        variant: 'success',
        title: `Added ${created.name}`,
        description: 'Default Mon–Fri clinic hours were provisioned automatically.',
      });
    },
    onError: (err) => {
      showToast({
        variant: 'error',
        title: 'Could not create physician',
        description: err instanceof ApiClientError ? err.message : 'Check input values.',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Parameters<typeof updateDoctorByManager>[1];
    }) => updateDoctorByManager(id, payload),
    onSuccess: (updated) => {
      setEditDoctor(null);
      invalidateDoctorData();
      showToast({
        variant: 'success',
        title: `Updated ${updated.name}`,
        description: 'Physician profile saved.',
      });
    },
    onError: (err) => {
      showToast({
        variant: 'error',
        title: 'Update failed',
        description: err instanceof ApiClientError ? err.message : 'Unable to save changes.',
      });
    },
  });

  const scheduleMutation = useMutation({
    mutationFn: ({
      doctorId,
      schedules,
    }: {
      doctorId: string;
      schedules: Parameters<typeof updateDoctorSchedule>[1];
    }) => updateDoctorSchedule(doctorId, schedules),
    onSuccess: () => {
      setScheduleDoctor(null);
      invalidateDoctorData();
      showToast({
        variant: 'success',
        title: 'Schedule updated',
        description: 'Clinic consultation slots recalculated.',
      });
    },
    onError: (err) => {
      showToast({
        variant: 'error',
        title: 'Schedule update failed',
        description: err instanceof ApiClientError ? err.message : 'Check time ranges.',
      });
    },
  });

  const openEdit = (doc: ManagerDoctorItem) => {
    setEditDoctor(doc);
    setEditName(doc.name);
    setEditSpecialty(doc.specialty);
    setEditQualifications(doc.qualifications);
    setEditExperience(String(doc.yearsOfExperience));
    setEditDuration(String(doc.consultationDurationMinutes));
    setEditAvailability(doc.availabilityStatus);
    setEditAccountStatus(doc.accountStatus);
    setEditBio(doc.bio || '');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: newName.trim(),
      email: newEmail.trim(),
      password: newPassword,
      specialty: newSpecialty.trim(),
      qualifications: newQualifications.trim(),
      yearsOfExperience: Number(newExperience) || 0,
      consultationDurationMinutes: Number(newDuration) || 30,
      bio: newBio.trim(),
    };
    if (isMock) {
      const created = addMockDoctor({
        name: payload.name,
        email: payload.email,
        specialty: payload.specialty,
        qualifications: payload.qualifications,
        yearsOfExperience: payload.yearsOfExperience,
        consultationDurationMinutes: payload.consultationDurationMinutes,
        bio: payload.bio,
        availabilityStatus: 'available',
        accountStatus: 'active',
      });
      setCreateOpen(false);
      setNewName('');
      setNewEmail('');
      setNewSpecialty('');
      setNewQualifications('');
      setNewBio('');
      showToast({
        variant: 'success',
        title: `Added ${created.name} (Mock)`,
        description: 'Added to sample preview data only.',
      });
      return;
    }
    createMutation.mutate(payload);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDoctor) return;
    const payload = {
      name: editName.trim(),
      specialty: editSpecialty.trim(),
      qualifications: editQualifications.trim(),
      yearsOfExperience: Number(editExperience) || 0,
      consultationDurationMinutes: Number(editDuration) || 30,
      availabilityStatus: editAvailability,
      accountStatus: editAccountStatus,
      bio: editBio.trim(),
    };
    if (isMock) {
      const updated = updateMockDoctor(editDoctor.id, payload);
      setEditDoctor(null);
      showToast({
        variant: 'success',
        title: `Updated ${updated?.name || editDoctor.name} (Mock)`,
        description: 'Saved to sample preview data only.',
      });
      return;
    }
    updateMutation.mutate({
      id: editDoctor.id,
      payload,
    });
  };

  return (
    <AppShellLayout
      title="Doctors & Schedules"
      breadcrumb="Clinic Administration / Physicians"
      actions={
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Physician</span>
        </Button>
      }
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
              placeholder="Search physician by name, email, or specialty..."
              aria-label="Search physicians"
              className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
            />
          </div>
        </Card>

        {isLoading ? (
          <Card>
            <SkeletonRows rows={5} />
          </Card>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No physicians found"
            description="Add a new physician profile or clear your search filter."
            actionLabel="Add Physician"
            onAction={() => setCreateOpen(true)}
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {doctors.map((doc) => {
              const activeDays = doc.schedules.filter((s) => s.isActive).length;
              return (
                <Card key={doc.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-slate-950 truncate">
                        {doc.name}
                      </h2>
                      <p className="text-xs text-slate-500 truncate">{doc.email}</p>
                      <p className="mt-1 text-sm font-medium text-sky-800">
                        {doc.specialty} · {doc.qualifications}
                      </p>
                      <p className="mt-1 text-xs text-slate-500 tabular-nums">
                        {doc.yearsOfExperience} yrs exp · {doc.consultationDurationMinutes}m slots ·{' '}
                        {activeDays} active clinic day{activeDays === 1 ? '' : 's'}
                      </p>
                    </div>
                    <StatusBadge status={doc.accountStatus} />
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-600">
                      Bookings:{' '}
                      <strong className="text-slate-900">
                        {doc.availabilityStatus === 'available' ? 'Open' : 'Paused'}
                      </strong>
                    </span>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => openEdit(doc)}>
                        Edit Profile
                      </Button>
                      <Button size="sm" onClick={() => setScheduleDoctor(doc)}>
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Schedule</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Physician Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add New Physician"
        description="Creates a doctor account with a default Monday–Friday clinic schedule."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreateSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Dr. Binta Drammeh"
              required
            />
            <Input
              label="Email"
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="dr.drammeh@teranga.med"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Temporary password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label="Specialty"
              value={newSpecialty}
              onChange={(e) => setNewSpecialty(e.target.value)}
              placeholder="Maternal & Antenatal Care"
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Qualifications"
              value={newQualifications}
              onChange={(e) => setNewQualifications(e.target.value)}
              placeholder="MD, FAAOS"
              required
            />
            <Input
              label="Experience (yrs)"
              type="number"
              min={0}
              max={70}
              value={newExperience}
              onChange={(e) => setNewExperience(e.target.value)}
            />
            <Input
              label="Slot (min)"
              type="number"
              min={10}
              max={120}
              value={newDuration}
              onChange={(e) => setNewDuration(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">Bio</label>
            <textarea
              rows={2}
              value={newBio}
              onChange={(e) => setNewBio(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={createMutation.isPending}>
              Create Physician
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Physician Modal */}
      <Modal
        isOpen={Boolean(editDoctor)}
        onClose={() => setEditDoctor(null)}
        title={editDoctor ? `Edit ${editDoctor.name}` : 'Edit Physician'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Full name"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              required
            />
            <Input
              label="Specialty"
              value={editSpecialty}
              onChange={(e) => setEditSpecialty(e.target.value)}
              required
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Input
              label="Qualifications"
              value={editQualifications}
              onChange={(e) => setEditQualifications(e.target.value)}
              required
            />
            <Input
              label="Experience (yrs)"
              type="number"
              min={0}
              max={70}
              value={editExperience}
              onChange={(e) => setEditExperience(e.target.value)}
            />
            <Input
              label="Default slot (min)"
              type="number"
              min={10}
              max={120}
              value={editDuration}
              onChange={(e) => setEditDuration(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Booking availability"
              value={editAvailability}
              onChange={(e) =>
                setEditAvailability(e.target.value as 'available' | 'unavailable')
              }
              options={[
                { value: 'available', label: 'Open for bookings' },
                { value: 'unavailable', label: 'Paused' },
              ]}
            />
            <Select
              label="Account status"
              value={editAccountStatus}
              onChange={(e) => setEditAccountStatus(e.target.value as AccountStatus)}
              options={[
                { value: 'active', label: 'Active' },
                { value: 'inactive', label: 'Inactive' },
              ]}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">Bio</label>
            <textarea
              rows={2}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              className="block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditDoctor(null)}>
              Cancel
            </Button>
            <Button type="submit" isLoading={updateMutation.isPending}>
              Save Profile
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Schedule Modal */}
      <Modal
        isOpen={Boolean(scheduleDoctor)}
        onClose={() => setScheduleDoctor(null)}
        title={scheduleDoctor ? `Weekly Schedule — ${scheduleDoctor.name}` : 'Weekly Schedule'}
        description="Configure active days, working hours, breaks, and daily limits."
        maxWidthClass="max-w-3xl"
      >
        {scheduleDoctor ? (
          <div className="max-h-[75vh] overflow-y-auto pr-1">
            <ScheduleEditor
              schedules={scheduleDoctor.schedules}
              defaultDuration={scheduleDoctor.consultationDurationMinutes}
              isSaving={scheduleMutation.isPending}
              onSave={async (schedules) => {
                if (isMock) {
                  updateMockDoctorSchedules(scheduleDoctor.id, schedules);
                  setScheduleDoctor(null);
                  showToast({
                    variant: 'success',
                    title: 'Schedule updated (Mock)',
                    description: 'Saved to sample preview data only.',
                  });
                  return;
                }
                await scheduleMutation.mutateAsync({
                  doctorId: scheduleDoctor.id,
                  schedules,
                });
              }}
            />
          </div>
        ) : null}
      </Modal>
    </AppShellLayout>
  );
}
