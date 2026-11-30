import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';
import type { DoctorScheduleDay } from '../../types/index';

const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export interface EditableScheduleDay {
  dayOfWeek: number;
  isActive: boolean;
  startTime: string;
  endTime: string;
  appointmentDurationMinutes: number;
  maxAppointmentsPerDay: string;
  breakPeriods: Array<{ startTime: string; endTime: string }>;
}

function normalizeWeek(
  existing: DoctorScheduleDay[],
  defaultDuration: number
): EditableScheduleDay[] {
  const map = new Map(existing.map((s) => [s.dayOfWeek, s]));
  return [1, 2, 3, 4, 5, 6, 0].map((dayOfWeek) => {
    const found = map.get(dayOfWeek);
    if (found) {
      return {
        dayOfWeek,
        isActive: found.isActive,
        startTime: found.startTime,
        endTime: found.endTime,
        appointmentDurationMinutes: found.appointmentDurationMinutes || defaultDuration,
        maxAppointmentsPerDay:
          found.maxAppointmentsPerDay != null ? String(found.maxAppointmentsPerDay) : '',
        breakPeriods: (found.breakPeriods || []).map((b) => ({
          startTime: b.startTime,
          endTime: b.endTime,
        })),
      };
    }
    const weekday = dayOfWeek >= 1 && dayOfWeek <= 5;
    return {
      dayOfWeek,
      isActive: weekday,
      startTime: '09:00',
      endTime: '17:00',
      appointmentDurationMinutes: defaultDuration,
      maxAppointmentsPerDay: '',
      breakPeriods: weekday ? [{ startTime: '12:30', endTime: '13:30' }] : [],
    };
  });
}

export function ScheduleEditor({
  schedules,
  defaultDuration = 30,
  isSaving = false,
  onSave,
}: {
  schedules: DoctorScheduleDay[];
  defaultDuration?: number;
  isSaving?: boolean;
  onSave: (
    payload: Array<{
      dayOfWeek: number;
      startTime: string;
      endTime: string;
      breakPeriods: Array<{ startTime: string; endTime: string }>;
      appointmentDurationMinutes: number;
      maxAppointmentsPerDay?: number | null;
      isActive: boolean;
    }>
  ) => Promise<void> | void;
}) {
  const [days, setDays] = useState<EditableScheduleDay[]>(() =>
    normalizeWeek(schedules, defaultDuration)
  );
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setDays(normalizeWeek(schedules, defaultDuration));
  }, [schedules, defaultDuration]);

  const updateDay = (dayOfWeek: number, patch: Partial<EditableScheduleDay>) => {
    setDays((prev) =>
      prev.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, ...patch } : d))
    );
    setValidationError(null);
  };

  const addBreak = (dayOfWeek: number) => {
    setDays((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dayOfWeek && d.breakPeriods.length < 4
          ? {
              ...d,
              breakPeriods: [...d.breakPeriods, { startTime: '12:30', endTime: '13:30' }],
            }
          : d
      )
    );
  };

  const removeBreak = (dayOfWeek: number, index: number) => {
    setDays((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dayOfWeek
          ? {
              ...d,
              breakPeriods: d.breakPeriods.filter((_, idx) => idx !== index),
            }
          : d
      )
    );
  };

  const updateBreak = (
    dayOfWeek: number,
    index: number,
    field: 'startTime' | 'endTime',
    value: string
  ) => {
    setDays((prev) =>
      prev.map((d) =>
        d.dayOfWeek === dayOfWeek
          ? {
              ...d,
              breakPeriods: d.breakPeriods.map((b, idx) =>
                idx === index ? { ...b, [field]: value } : b
              ),
            }
          : d
      )
    );
    setValidationError(null);
  };

  const handleSave = async () => {
    for (const day of days) {
      if (day.isActive && day.startTime >= day.endTime) {
        setValidationError(`${DAY_NAMES[day.dayOfWeek]}: End time must be after start time.`);
        return;
      }
      for (const br of day.breakPeriods) {
        if (br.startTime >= br.endTime) {
          setValidationError(
            `${DAY_NAMES[day.dayOfWeek]}: Break end time must be after start time.`
          );
          return;
        }
        if (day.isActive && (br.startTime < day.startTime || br.endTime > day.endTime)) {
          setValidationError(
            `${DAY_NAMES[day.dayOfWeek]}: Break periods must fall inside clinic hours.`
          );
          return;
        }
      }
    }

    const payload = days.map((d) => ({
      dayOfWeek: d.dayOfWeek,
      isActive: d.isActive,
      startTime: d.startTime,
      endTime: d.endTime,
      appointmentDurationMinutes: Number(d.appointmentDurationMinutes) || 30,
      maxAppointmentsPerDay: d.maxAppointmentsPerDay.trim()
        ? Number(d.maxAppointmentsPerDay)
        : null,
      breakPeriods: d.breakPeriods,
    }));

    await onSave(payload);
  };

  return (
    <div className="space-y-4">
      {validationError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800"
        >
          {validationError}
        </div>
      ) : null}

      <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        {days.map((day) => (
          <div key={day.dayOfWeek} className="p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={day.isActive}
                  onChange={(e) => updateDay(day.dayOfWeek, { isActive: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-sky-700 focus:ring-sky-600"
                />
                <span className="text-sm font-semibold text-slate-900">
                  {DAY_NAMES[day.dayOfWeek]}
                </span>
              </label>

              {day.isActive ? (
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5 text-slate-600">
                    <span>From</span>
                    <input
                      type="time"
                      value={day.startTime}
                      onChange={(e) => updateDay(day.dayOfWeek, { startTime: e.target.value })}
                      className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900 tabular-nums"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-600">
                    <span>To</span>
                    <input
                      type="time"
                      value={day.endTime}
                      onChange={(e) => updateDay(day.dayOfWeek, { endTime: e.target.value })}
                      className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900 tabular-nums"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-600">
                    <span>Slot (min)</span>
                    <select
                      value={day.appointmentDurationMinutes}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, {
                          appointmentDurationMinutes: Number(e.target.value),
                        })
                      }
                      className="rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900 tabular-nums"
                    >
                      <option value={15}>15</option>
                      <option value={20}>20</option>
                      <option value={30}>30</option>
                      <option value={45}>45</option>
                      <option value={60}>60</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-1.5 text-slate-600">
                    <span>Daily cap</span>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      placeholder="No cap"
                      value={day.maxAppointmentsPerDay}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { maxAppointmentsPerDay: e.target.value })
                      }
                      className="w-20 rounded-md border border-slate-300 px-2 py-1 text-xs text-slate-900 tabular-nums"
                    />
                  </label>
                </div>
              ) : (
                <span className="text-xs text-slate-500">Clinic closed on this day</span>
              )}
            </div>

            {day.isActive ? (
              <div className="pl-6 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500">Breaks:</span>
                {day.breakPeriods.map((br, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1"
                  >
                    <input
                      type="time"
                      value={br.startTime}
                      onChange={(e) => updateBreak(day.dayOfWeek, idx, 'startTime', e.target.value)}
                      className="bg-transparent text-xs text-slate-800 tabular-nums"
                    />
                    <span className="text-xs text-slate-400">–</span>
                    <input
                      type="time"
                      value={br.endTime}
                      onChange={(e) => updateBreak(day.dayOfWeek, idx, 'endTime', e.target.value)}
                      className="bg-transparent text-xs text-slate-800 tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => removeBreak(day.dayOfWeek, idx)}
                      aria-label="Remove break period"
                      className="rounded p-0.5 text-slate-400 hover:text-red-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
                {day.breakPeriods.length < 4 ? (
                  <button
                    type="button"
                    onClick={() => addBreak(day.dayOfWeek)}
                    className="inline-flex items-center gap-1 rounded-lg border border-dashed border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-600 hover:border-sky-600 hover:text-sky-700"
                  >
                    <Plus className="h-3 w-3" />
                    <span>Add break</span>
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>

      <div className="flex justify-end">
        <Button onClick={handleSave} isLoading={isSaving}>
          Save Weekly Schedule
        </Button>
      </div>
    </div>
  );
}
