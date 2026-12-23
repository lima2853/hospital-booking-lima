import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckSquare, Search } from 'lucide-react';
import { AppShellLayout } from '../../layouts/AppShellLayout';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatusBadge } from '../../components/ui/StatusBadge';
import {
  approveAppointment,
  completeAppointment,
  noShowAppointment,
  verifyBookingReference,
} from '../../services/appointment.service';
import { useToast } from '../../context/ToastContext';
import { ApiClientError } from '../../services/api';
import type { Appointment } from '../../types/index';

export function VerifyReferencePage() {
  const [referenceInput, setReferenceInput] = useState('');
  const [verifiedAppointment, setVerifiedAppointment] = useState<Appointment | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = referenceInput.trim().toUpperCase();
    if (!cleaned) {
      setLookupError('Enter a booking reference such as MED-2026-104201.');
      return;
    }
    setLookupError(null);
    setIsLookingUp(true);
    try {
      const result = await verifyBookingReference(cleaned);
      setVerifiedAppointment(result);
    } catch (error) {
      setVerifiedAppointment(null);
      setLookupError(
        error instanceof ApiClientError
          ? error.message
          : 'No matching booking reference was found.'
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  const refreshAfterAction = (updated: Appointment, title: string) => {
    setVerifiedAppointment(updated);
    void queryClient.invalidateQueries({ queryKey: ['appointments'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    showToast({ variant: 'success', title, description: updated.bookingReference });
  };

  const approveMut = useMutation({
    mutationFn: (id: string) => approveAppointment(id),
    onSuccess: (u) => refreshAfterAction(u, 'Appointment approved'),
  });

  const completeMut = useMutation({
    mutationFn: (id: string) => completeAppointment(id),
    onSuccess: (u) => refreshAfterAction(u, 'Consultation completed'),
  });

  const noShowMut = useMutation({
    mutationFn: (id: string) => noShowAppointment(id),
    onSuccess: (u) => refreshAfterAction(u, 'Recorded as no-show'),
  });

  return (
    <AppShellLayout
      title="Verify Booking Reference"
      breadcrumb="Physician Portal / Verify Reference"
    >
      <div className="max-w-2xl space-y-6">
        <Card
          title="Booking Check-In Verification"
          description="Enter a patient’s unique MED-YYYY-XXXXXX reference to verify their appointment"
        >
          <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={referenceInput}
                onChange={(e) => setReferenceInput(e.target.value.toUpperCase())}
                placeholder="MED-2026-104201"
                aria-label="Booking reference"
                className="block w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3.5 py-2.5 font-mono text-sm uppercase text-slate-900 placeholder:normal-case placeholder:text-slate-400 focus:border-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-100"
              />
            </div>
            <Button type="submit" isLoading={isLookingUp}>
              <CheckSquare className="h-4 w-4" aria-hidden="true" />
              <span>Verify Reference</span>
            </Button>
          </form>

          {lookupError ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
            >
              {lookupError}
            </div>
          ) : null}
        </Card>

        {verifiedAppointment ? (
          <Card title="Verified Appointment Record">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
                <div>
                  <p className="text-xs text-slate-500">Reference</p>
                  <p className="font-mono text-lg font-bold text-slate-950 tabular-nums">
                    {verifiedAppointment.bookingReference}
                  </p>
                </div>
                <StatusBadge status={verifiedAppointment.status} />
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-sm">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Patient</p>
                  <p className="font-semibold text-slate-950">
                    {verifiedAppointment.patient?.name}
                  </p>
                  <p className="text-xs text-slate-600">{verifiedAppointment.patient?.email}</p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-xs text-slate-500">Scheduled Slot</p>
                  <p className="font-semibold text-slate-950 tabular-nums">
                    {verifiedAppointment.appointmentDate}
                  </p>
                  <p className="text-xs text-slate-600 tabular-nums">
                    {verifiedAppointment.startTime} – {verifiedAppointment.endTime}
                  </p>
                </div>
              </div>

              {verifiedAppointment.reason ? (
                <p className="text-xs text-slate-600">
                  <strong>Visit note:</strong> {verifiedAppointment.reason}
                </p>
              ) : null}

              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                {verifiedAppointment.status === 'Pending' ? (
                  <Button
                    size="sm"
                    onClick={() => approveMut.mutate(verifiedAppointment._id)}
                    isLoading={approveMut.isPending}
                  >
                    Approve Appointment
                  </Button>
                ) : null}
                {verifiedAppointment.status === 'Approved' ? (
                  <>
                    <Button
                      size="sm"
                      onClick={() => completeMut.mutate(verifiedAppointment._id)}
                      isLoading={completeMut.isPending}
                    >
                      Mark Completed
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => noShowMut.mutate(verifiedAppointment._id)}
                      isLoading={noShowMut.isPending}
                    >
                      Mark No-show
                    </Button>
                  </>
                ) : null}
              </div>
            </div>
          </Card>
        ) : null}
      </div>
    </AppShellLayout>
  );
}
