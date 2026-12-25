import {
  CheckCircle2,
  Clock,
  XCircle,
  Ban,
  UserX,
  BadgeCheck,
  Power,
} from 'lucide-react';
import type { AccountStatus, AppointmentStatus } from '../../types/index';

type StatusValue = AppointmentStatus | AccountStatus;

interface StatusConfig {
  label: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  Icon: typeof Clock;
}

const STATUS_MAP: Record<StatusValue, StatusConfig> = {
  Pending: {
    label: 'Pending review',
    textClass: 'text-amber-800',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    Icon: Clock,
  },
  Approved: {
    label: 'Approved',
    textClass: 'text-sky-800',
    bgClass: 'bg-sky-50',
    borderClass: 'border-sky-200',
    Icon: BadgeCheck,
  },
  Completed: {
    label: 'Completed',
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    Icon: CheckCircle2,
  },
  Rejected: {
    label: 'Rejected',
    textClass: 'text-red-800',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
    Icon: XCircle,
  },
  Cancelled: {
    label: 'Cancelled',
    textClass: 'text-slate-700',
    bgClass: 'bg-slate-100',
    borderClass: 'border-slate-200',
    Icon: Ban,
  },
  'No-show': {
    label: 'No-show',
    textClass: 'text-rose-800',
    bgClass: 'bg-rose-50',
    borderClass: 'border-rose-200',
    Icon: UserX,
  },
  active: {
    label: 'Active',
    textClass: 'text-emerald-800',
    bgClass: 'bg-emerald-50',
    borderClass: 'border-emerald-200',
    Icon: CheckCircle2,
  },
  inactive: {
    label: 'Inactive',
    textClass: 'text-slate-700',
    bgClass: 'bg-slate-100',
    borderClass: 'border-slate-200',
    Icon: Power,
  },
};

const FALLBACK_STATUS: StatusConfig = {
  label: 'Unknown',
  textClass: 'text-slate-700',
  bgClass: 'bg-slate-100',
  borderClass: 'border-slate-200',
  Icon: Clock,
};

export function StatusBadge({ status }: { status?: StatusValue | string | null }) {
  const cfg = (status && STATUS_MAP[status as StatusValue]) || {
    ...FALLBACK_STATUS,
    label: status ? String(status) : 'Active',
  };
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cfg.bgClass} ${cfg.borderClass} ${cfg.textClass}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{cfg.label}</span>
    </span>
  );
}
