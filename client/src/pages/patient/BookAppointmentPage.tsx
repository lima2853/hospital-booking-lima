import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState, ErrorState, SkeletonRows } from '../../components/ui/States';
import { fetchAvailableSlots, fetchDoctors } from '../../services/doctor.service';
import { createAppointment } from '../../services/appointment.service';
import { useToast } from '../../context/ToastContext';
import { ApiClientError } from '../../services/api';
import type { Appointment } from '../../types/index';

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BookAppointmentPage() {
  const [searchParams] = useSearchParams();
  const initialDoctorId = searchParams.get('doctorId') || '';

  const [doctorId, setDoctorId] = useState(initialDoctorId);
  const [appointmentDate, setAppointmentDate] = useState(getTodayIso());
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  const [reason, setReason] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Appointment | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const { data: doctors = [], isLoading: isDoctorsLoading } = useQuery({
    queryKey: ['doctors', 'available-only'],
    queryFn: () => fetchDoctors({ availabilityStatus: 'available' }),
  });

  useEffect(() => {
    if (!doctorId && doctors.length > 0) {
      setDoctorId(doctors[0].id);
    }
  }, [doctorId, doctors]);

  useEffect(() => {
    setSelectedSlot('');
    setSubmitError(null);
  }, [doctorId, appointmentDate]);

  const {
    data: slotsResult,
    isLoading: isSlotsLoading,
    isError: isSlotsError,
    refetch: refetchSlots,
  } = useQuery({
    queryKey: ['available-slots', doctorId, appointmentDate],
    queryFn: () => fetchAvailableSlots(doctorId, appointmentDate),
    enabled: Boolean(doctorId && appointmentDate),
  });

  const bookMutation = useMutation({
    mutationFn: createAppointment,
    onSuccess: (created) => {
      setConfirmedBooking(created);
      void queryClient.invalidateQueries({ queryKey: ['available-slots'] });
      void queryClient.invalidateQueries({ queryKey: ['appointments'] });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['notifications'] });
      showToast({
        variant: 'success',
        title: `Request submitted (${created.bookingReference})`,
        description: 'Your consultation request is now pending physician review.',
      });
    },
    onError: (err) => {
      const msg =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to submit booking request. Please choose another slot.';
      setSubmitError(msg);
      void refetchSlots();
    },
  });

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doctorId || !appointmentDate || !selectedSlot) {
      setSubmitError('Please select a physician, date, and available time slot.');
      return;
    }
    setSubmitError(null);
    bookMutation.mutate({
      doctorId,
      appointmentDate,
      startTime: selectedSlot,
      reason: reason.trim(),
    });
  };

  if (confirmedBooking) {
    return (
      <AppShellLayout
        title="Booking Confirmed"
        breadcrumb="Patient Portal / Book Appointment"
      >
        <Card className="mx-auto max-w-xl">
          <div className="space-y-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  Appointment Request Submitted
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Keep your booking reference for check-in and status tracking.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">Booking Reference</p>
                <p className="font-mono text-xl font-bold text-slate-950 tabular-nums">
                  {confirmedBooking.bookingReference}
                </p>
              </div>
              <StatusBadge status={confirmedBooking.status} />
            </div>

            <dl className="grid gap-3 sm:grid-cols-2 text-sm">
              <div className="rounded-lg border border-slate-200 p-3">
                <dt className="text-xs text-slate-500">Physician</dt>
                <dd className="mt-0.5 font-semibold text-slate-950">
                  {confirmedBooking.doctor?.user?.name}
                </dd>
                <dd className="text-xs text-slate-600">{confirmedBooking.doctor?.specialty}</dd>
              </div>
              <div className="rounded-lg border border-slate-200 p-3">
                <dt className="text-xs text-slate-500">Date & Time</dt>
                <dd className="mt-0.5 font-semibold text-slate-950 tabular-nums">
                  {confirmedBooking.appointmentDate}
                </dd>
                <dd className="text-xs text-slate-600 tabular-nums">
                  {confirmedBooking.startTime} – {confirmedBooking.endTime}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link to="/patient/appointments">
                <Button>View My Appointments</Button>
              </Link>
              <Button
                variant="outline"
                onClick={() => {
                  setConfirmedBooking(null);
                  setSelectedSlot('');
                  setReason('');
                }}
              >
                Book Another Visit
              </Button>
            </div>
          </div>
        </Card>
      </AppShellLayout>
    );
  }

  return (
    <AppShellLayout
      title="Book Appointment"
      breadcrumb="Patient Portal / Book Appointment"
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Card
          title="Select Specialist & Date"
          description="Available slots update dynamically from the physician’s live schedule"
          className="lg:col-span-2"
        >
          {isDoctorsLoading ? (
            <SkeletonRows rows={4} />
          ) : doctors.length === 0 ? (
            <EmptyState
              title="No physicians currently accepting bookings"
              description="Please check back shortly or contact clinic reception."
            />
          ) : (
            <form onSubmit={handleBook} className="space-y-5">
              {submitError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
                >
                  {submitError}
                </div>
              ) : null}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-doctor"
                    className="mb-1.5 block text-sm font-medium text-slate-800"
                  >
                    Physician
                  </label>
                  <select
                    id="booking-doctor"
                    value={doctorId}
                    onChange={(e) => setDoctorId(e.target.value)}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  >
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} ({doc.specialty})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-date"
                    className="mb-1.5 block text-sm font-medium text-slate-800"
                  >
                    Consultation Date
                  </label>
                  <input
                    id="booking-date"
                    type="date"
                    min={getTodayIso()}
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-800">
                    Available Time Slots
                  </span>
                  {slotsResult?.slots ? (
                    <span className="text-xs text-slate-500 tabular-nums">
                      {slotsResult.slots.length} open slot
                      {slotsResult.slots.length === 1 ? '' : 's'}
                    </span>
                  ) : null}
                </div>

                {isSlotsLoading ? (
                  <SkeletonRows rows={2} />
                ) : isSlotsError ? (
                  <ErrorState onRetry={() => void refetchSlots()} />
                ) : !slotsResult || slotsResult.slots.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center">
                    <Clock className="mx-auto h-5 w-5 text-slate-400" aria-hidden="true" />
                    <p className="mt-2 text-sm font-medium text-slate-800">
                      {slotsResult?.reason || 'No open slots on this date'}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Try choosing another weekday or physician.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {slotsResult.slots.map((slot) => {
                      const active = selectedSlot === slot.startTime;
                      return (
                        <button
                          key={slot.startTime}
                          type="button"
                          onClick={() => setSelectedSlot(slot.startTime)}
                          className={`rounded-lg border px-3 py-2.5 text-xs font-semibold tabular-nums transition-colors ${
                            active
                              ? 'border-sky-700 bg-sky-700 text-white'
                              : 'border-slate-200 bg-white text-slate-800 hover:border-sky-600 hover:bg-sky-50'
                          }`}
                        >
                          {slot.startTime} – {slot.endTime}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-reason"
                  className="mb-1.5 block text-sm font-medium text-slate-800"
                >
                  Reason for visit (optional)
                </label>
                <textarea
                  id="booking-reason"
                  rows={3}
                  maxLength={500}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Briefly describe symptoms, follow-up topic, or consultation goal"
                  className="block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
                />
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="lg"
                  disabled={!selectedSlot}
                  isLoading={bookMutation.isPending}
                >
                  Submit Booking Request
                </Button>
              </div>
            </form>
          )}
        </Card>

        <Card title="Booking Policy" description="Before submitting your request">
          <ul className="space-y-3 text-xs leading-relaxed text-slate-600">
            <li className="flex items-start gap-2">
              <Calendar className="h-4 w-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Submitted requests start as <strong>Pending</strong> until confirmed by your
                physician or clinic administration.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="h-4 w-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Reserved slots are locked automatically to prevent double-booking conflicts.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Approved appointments must be cancelled at least 12 hours prior to start time.
              </span>
            </li>
          </ul>
        </Card>
      </div>
    </AppShellLayout>
  );
}
