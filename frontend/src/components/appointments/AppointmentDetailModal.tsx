import React from 'react';
import { Calendar, Clock, FileText, Stethoscope, User as UserIcon } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { StatusBadge } from '../ui/StatusBadge';
import type { Appointment } from '../../types/index';

interface AppointmentDetailModalProps {
  appointment: Appointment | null;
  onClose: () => void;
  footerActions?: React.ReactNode;
}

export function AppointmentDetailModal({
  appointment,
  onClose,
  footerActions,
}: AppointmentDetailModalProps) {
  if (!appointment) return null;

  return (
    <Modal
      isOpen={Boolean(appointment)}
      onClose={onClose}
      title={`Booking ${appointment.bookingReference}`}
      description="Complete appointment record and status audit trail"
      maxWidthClass="max-w-2xl"
      footer={footerActions}
    >
      <div className="space-y-5 max-h-[70vh] overflow-y-auto pr-1">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
          <div>
            <p className="text-xs text-slate-500">Booking Reference</p>
            <p className="font-mono text-base font-semibold tracking-tight text-slate-950 tabular-nums">
              {appointment.bookingReference}
            </p>
          </div>
          <StatusBadge status={appointment.status} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Stethoscope className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>Attending Physician</span>
            </div>
            <p className="text-sm font-semibold text-slate-950">
              {appointment.doctor?.user?.name || 'Physician'}
            </p>
            <p className="text-xs text-slate-600">
              {appointment.doctor?.specialty}
              {appointment.doctor?.qualifications ? ` · ${appointment.doctor.qualifications}` : ''}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3.5 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <UserIcon className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>Patient</span>
            </div>
            <p className="text-sm font-semibold text-slate-950">
              {appointment.patient?.name || 'Patient'}
            </p>
            <p className="text-xs text-slate-600">{appointment.patient?.email || '—'}</p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3.5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Calendar className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>Consultation Date</span>
            </div>
            <p className="text-sm font-semibold text-slate-950 tabular-nums">
              {appointment.appointmentDate}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 p-3.5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <Clock className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              <span>Time Slot</span>
            </div>
            <p className="text-sm font-semibold text-slate-950 tabular-nums">
              {appointment.startTime} – {appointment.endTime}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 p-3.5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <FileText className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
            <span>Reason for Visit</span>
          </div>
          <p className="text-sm text-slate-800">
            {appointment.reason?.trim() ? appointment.reason : 'No reason specified.'}
          </p>
        </div>

        {appointment.rejectionReason ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-xs font-semibold text-red-900">Rejection Note</p>
            <p className="mt-1 text-sm text-red-800">{appointment.rejectionReason}</p>
          </div>
        ) : null}

        {appointment.cancellationInfo?.cancelledAt ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
            <p className="text-xs font-semibold text-slate-900">
              Cancelled by {appointment.cancellationInfo.cancelledByRole || 'user'}
            </p>
            <p className="mt-1 text-sm text-slate-700">
              {appointment.cancellationInfo.reason || 'No cancellation reason provided.'}
            </p>
          </div>
        ) : null}

        <div>
          <h4 className="text-xs font-semibold text-slate-700 mb-2.5">Status History</h4>
          <ol className="space-y-2 border-l border-slate-200 pl-4">
            {(appointment.statusHistory || []).map((entry, idx) => (
              <li key={`${entry.status}-${idx}`} className="text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">{entry.status}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-600 capitalize">{entry.changedByRole}</span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 tabular-nums">
                    {new Date(entry.changedAt).toLocaleString()}
                  </span>
                </div>
                {entry.note ? <p className="mt-0.5 text-slate-600">{entry.note}</p> : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Modal>
  );
}
