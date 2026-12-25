import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_MOCK_APPOINTMENTS,
  INITIAL_MOCK_NOTIFICATIONS,
  MOCK_DOCTORS,
  MOCK_PATIENTS,
} from '../data/mockDashboardData';
import type {
  Appointment,
  AppointmentStatus,
  DoctorScheduleDay,
  ManagerDoctorItem,
  NotificationItem,
  PatientDirectoryItem,
  UserRole,
} from '../types/index';

export type DataSourceMode = 'live' | 'mock';

const STORAGE_KEY = 'teranga_data_mode';

interface DataSourceContextValue {
  dataMode: DataSourceMode;
  isMock: boolean;
  setDataMode: (mode: DataSourceMode) => void;
  toggleDataMode: () => void;
  mockPatients: PatientDirectoryItem[];
  mockDoctors: ManagerDoctorItem[];
  mockAppointments: Appointment[];
  mockNotifications: NotificationItem[];
  updateMockAppointmentStatus: (
    id: string,
    nextStatus: AppointmentStatus,
    actorRole: UserRole,
    note?: string
  ) => Appointment | null;
  addMockDoctor: (doctor: Omit<ManagerDoctorItem, 'id' | 'userId' | 'schedules'>) => ManagerDoctorItem;
  updateMockDoctor: (id: string, patch: Partial<ManagerDoctorItem>) => ManagerDoctorItem | null;
  updateMockDoctorSchedules: (doctorId: string, schedules: DoctorScheduleDay[]) => void;
  markMockNotificationRead: (id: string) => void;
  markAllMockNotificationsRead: () => void;
}

const DataSourceContext = createContext<DataSourceContextValue | undefined>(undefined);

function readInitialMode(): DataSourceMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === 'mock' ? 'mock' : 'live';
  } catch {
    return 'live';
  }
}

export function DataSourceProvider({ children }: { children: React.ReactNode }) {
  const [dataMode, setDataModeState] = useState<DataSourceMode>(readInitialMode);
  const [mockAppointments, setMockAppointments] = useState<Appointment[]>(INITIAL_MOCK_APPOINTMENTS);
  const [mockDoctors, setMockDoctors] = useState<ManagerDoctorItem[]>(MOCK_DOCTORS);
  const [mockNotifications, setMockNotifications] = useState<NotificationItem[]>(
    INITIAL_MOCK_NOTIFICATIONS
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, dataMode);
    } catch {
      // Ignore storage write errors in restricted browsing contexts
    }
  }, [dataMode]);

  const setDataMode = useCallback((mode: DataSourceMode) => {
    setDataModeState(mode);
  }, []);

  const toggleDataMode = useCallback(() => {
    setDataModeState((prev) => (prev === 'live' ? 'mock' : 'live'));
  }, []);

  const updateMockAppointmentStatus = useCallback(
    (id: string, nextStatus: AppointmentStatus, actorRole: UserRole, note?: string) => {
      let updated: Appointment | null = null;
      const now = new Date().toISOString();
      setMockAppointments((prev) =>
        prev.map((appt) => {
          if (appt._id !== id) return appt;
          updated = {
            ...appt,
            status: nextStatus,
            rejectionReason: nextStatus === 'Rejected' ? note || appt.rejectionReason : appt.rejectionReason,
            cancellationInfo:
              nextStatus === 'Cancelled'
                ? { cancelledByRole: actorRole, reason: note || '', cancelledAt: now }
                : appt.cancellationInfo,
            statusHistory: [
              ...appt.statusHistory,
              {
                status: nextStatus,
                changedBy: `mock-${actorRole}`,
                changedByRole: actorRole,
                note: note || `Status updated to ${nextStatus}`,
                changedAt: now,
              },
            ],
            updatedAt: now,
          };
          return updated;
        })
      );
      return updated;
    },
    []
  );

  const addMockDoctor = useCallback(
    (doctor: Omit<ManagerDoctorItem, 'id' | 'userId' | 'schedules'>): ManagerDoctorItem => {
      const id = `mock-doc-${Date.now()}`;
      const created: ManagerDoctorItem = {
        ...doctor,
        id,
        userId: `mock-doc-user-${Date.now()}`,
        schedules: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
          _id: `mock-sched-${id}-${dayOfWeek}`,
          doctor: id,
          dayOfWeek,
          startTime: '09:00',
          endTime: '17:00',
          breakPeriods: [{ startTime: '12:30', endTime: '13:30' }],
          appointmentDurationMinutes: doctor.consultationDurationMinutes || 30,
          maxAppointmentsPerDay: 12,
          isActive: true,
        })),
      };
      setMockDoctors((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateMockDoctor = useCallback(
    (id: string, patch: Partial<ManagerDoctorItem>): ManagerDoctorItem | null => {
      let updated: ManagerDoctorItem | null = null;
      setMockDoctors((prev) =>
        prev.map((doc) => {
          if (doc.id !== id) return doc;
          updated = { ...doc, ...patch };
          return updated;
        })
      );
      return updated;
    },
    []
  );

  const updateMockDoctorSchedules = useCallback(
    (doctorId: string, schedules: DoctorScheduleDay[]) => {
      setMockDoctors((prev) =>
        prev.map((doc) => (doc.id === doctorId ? { ...doc, schedules } : doc))
      );
    },
    []
  );

  const markMockNotificationRead = useCallback((id: string) => {
    const now = new Date().toISOString();
    setMockNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, isRead: true, readAt: now } : n))
    );
  }, []);

  const markAllMockNotificationsRead = useCallback(() => {
    const now = new Date().toISOString();
    setMockNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: now })));
  }, []);

  return (
    <DataSourceContext.Provider
      value={{
        dataMode,
        isMock: dataMode === 'mock',
        setDataMode,
        toggleDataMode,
        mockPatients: MOCK_PATIENTS,
        mockDoctors,
        mockAppointments,
        mockNotifications,
        updateMockAppointmentStatus,
        addMockDoctor,
        updateMockDoctor,
        updateMockDoctorSchedules,
        markMockNotificationRead,
        markAllMockNotificationsRead,
      }}
    >
      {children}
    </DataSourceContext.Provider>
  );
}

export function useDataSource(): DataSourceContextValue {
  const ctx = useContext(DataSourceContext);
  if (!ctx) {
    throw new Error('useDataSource must be used within a DataSourceProvider');
  }
  return ctx;
}
