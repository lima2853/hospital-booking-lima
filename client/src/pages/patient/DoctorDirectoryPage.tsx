import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Clock, Search, Stethoscope } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchDoctorById, fetchDoctors, fetchSpecialties } from '../../services/doctor.service';
import type { DoctorSummary } from '../../types/index';

const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FULL_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function DoctorDirectoryPage() {
  const [search, setSearch] = useState('');
  const [specialty, setSpecialty] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(null);

  const { data: specialties = [] } = useQuery({
    queryKey: ['specialties'],
    queryFn: fetchSpecialties,
  });

  const {
    data: doctors = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['doctors', search, specialty, availability],
    queryFn: () =>
      fetchDoctors({
        search,
        specialty,
        availabilityStatus: availability,
      }),
  });

  const { data: doctorDetail, isLoading: isDetailLoading } = useQuery({
    queryKey: ['doctor-detail', selectedDoctorId],
    queryFn: () => fetchDoctorById(selectedDoctorId!),
    enabled: Boolean(selectedDoctorId),
  });

  return (
    <AppShellLayout
      title="Find a Doctor"
      breadcrumb="Patient Portal / Doctor Directory"
    >
      <div className="space-y-6">
        <Card>
          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search physician name or specialty..."
                aria-label="Search doctors"
                className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>

            <select
              value={specialty}
              onChange={(e) => setSpecialty(e.target.value)}
              aria-label="Filter by specialty"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
            >
              <option value="all">All specialties</option>
              {specialties.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>

            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              aria-label="Filter by booking availability"
              className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
            >
              <option value="all">All availability statuses</option>
              <option value="available">Available for booking</option>
              <option value="unavailable">Currently unavailable</option>
            </select>
          </div>
        </Card>

        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <Card key={n}>
                <SkeletonRows rows={3} />
              </Card>
            ))}
          </div>
        ) : isError ? (
          <ErrorState onRetry={() => void refetch()} />
        ) : doctors.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="No matching physicians found"
            description="Try clearing your search term or selecting a different specialty filter."
            actionLabel="Reset Filters"
            onAction={() => {
              setSearch('');
              setSpecialty('all');
              setAvailability('all');
            }}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {doctors.map((doc: DoctorSummary) => (
              <Card key={doc.id} className="flex flex-col justify-between">
                <div className="flex items-start gap-4">
                  {doc.avatarUrl ? (
                    <img
                      src={doc.avatarUrl}
                      alt={doc.name}
                      className="h-16 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-lg border border-slate-200 bg-sky-50 text-sky-700 shrink-0">
                      <Stethoscope className="h-7 w-7" aria-hidden="true" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-base font-semibold text-slate-950 truncate">
                        {doc.name}
                      </h2>
                      <span
                        className={`text-xs font-medium ${
                          doc.availabilityStatus === 'available'
                            ? 'text-emerald-700'
                            : 'text-slate-500'
                        }`}
                      >
                        {doc.availabilityStatus === 'available' ? 'Accepting bookings' : 'Paused'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-sky-800">
                      {doc.specialty} · {doc.qualifications}
                    </p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {doc.yearsOfExperience} yrs experience · {doc.consultationDurationMinutes} min slots
                    </p>
                    {doc.bio ? (
                      <p className="pt-1 text-xs leading-relaxed text-slate-600 line-clamp-2">
                        {doc.bio}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-600">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                    <span>
                      {doc.workingDays.length > 0
                        ? doc.workingDays.map((d) => SHORT_DAYS[d]).join(' · ')
                        : 'Schedule not published'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedDoctorId(doc.id)}
                    >
                      Schedule
                    </Button>
                    {doc.availabilityStatus === 'available' ? (
                      <Link to={`/patient/book?doctorId=${doc.id}`}>
                        <Button size="sm">Book</Button>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedDoctorId)}
        onClose={() => setSelectedDoctorId(null)}
        title={doctorDetail ? doctorDetail.name : 'Physician Schedule'}
        description={
          doctorDetail
            ? `${doctorDetail.specialty} · ${doctorDetail.qualifications}`
            : 'Loading clinic schedule...'
        }
        footer={
          doctorDetail?.availabilityStatus === 'available' ? (
            <Link to={`/patient/book?doctorId=${doctorDetail.id}`}>
              <Button size="sm">Book Appointment</Button>
            </Link>
          ) : undefined
        }
      >
        {isDetailLoading || !doctorDetail ? (
          <SkeletonRows rows={4} />
        ) : (
          <div className="space-y-4">
            {doctorDetail.bio ? (
              <p className="text-sm text-slate-600 leading-relaxed">{doctorDetail.bio}</p>
            ) : null}
            <div>
              <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <Clock className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
                <span>Weekly Clinic Hours</span>
              </h4>
              <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {doctorDetail.schedules.filter((s) => s.isActive).length === 0 ? (
                  <p className="p-3 text-xs text-slate-500">No active clinic hours configured.</p>
                ) : (
                  doctorDetail.schedules
                    .filter((s) => s.isActive)
                    .map((s) => (
                      <div
                        key={s.dayOfWeek}
                        className="flex items-center justify-between px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-slate-900">
                          {FULL_DAYS[s.dayOfWeek]}
                        </span>
                        <span className="text-slate-600 tabular-nums">
                          {s.startTime} – {s.endTime} ({s.appointmentDurationMinutes}m)
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </AppShellLayout>
  );
}
