import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  INITIAL_MOCK_APPOINTMENTS,
  INITIAL_MOCK_NOTIFICATIONS,
  MOCK_DOCTORS,
  MOCK_PATIENTS
} from "../data/mockDashboardData";
const STORAGE_KEY = "teranga_data_mode";
const DataSourceContext = createContext(void 0);
function readInitialMode() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "mock" ? "mock" : "live";
  } catch {
    return "live";
  }
}
function DataSourceProvider({ children }) {
  const [dataMode, setDataModeState] = useState(readInitialMode);
  const [mockAppointments, setMockAppointments] = useState(INITIAL_MOCK_APPOINTMENTS);
  const [mockDoctors, setMockDoctors] = useState(MOCK_DOCTORS);
  const [mockNotifications, setMockNotifications] = useState(
    INITIAL_MOCK_NOTIFICATIONS
  );
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, dataMode);
    } catch {
    }
  }, [dataMode]);
  const setDataMode = useCallback((mode) => {
    setDataModeState(mode);
  }, []);
  const toggleDataMode = useCallback(() => {
    setDataModeState((prev) => prev === "live" ? "mock" : "live");
  }, []);
  const updateMockAppointmentStatus = useCallback(
    (id, nextStatus, actorRole, note) => {
      let updated = null;
      const now = (/* @__PURE__ */ new Date()).toISOString();
      setMockAppointments(
        (prev) => prev.map((appt) => {
          if (appt._id !== id) return appt;
          updated = {
            ...appt,
            status: nextStatus,
            rejectionReason: nextStatus === "Rejected" ? note || appt.rejectionReason : appt.rejectionReason,
            cancellationInfo: nextStatus === "Cancelled" ? { cancelledByRole: actorRole, reason: note || "", cancelledAt: now } : appt.cancellationInfo,
            statusHistory: [
              ...appt.statusHistory,
              {
                status: nextStatus,
                changedBy: `mock-${actorRole}`,
                changedByRole: actorRole,
                note: note || `Status updated to ${nextStatus}`,
                changedAt: now
              }
            ],
            updatedAt: now
          };
          return updated;
        })
      );
      return updated;
    },
    []
  );
  const addMockDoctor = useCallback(
    (doctor) => {
      const id = `mock-doc-${Date.now()}`;
      const created = {
        ...doctor,
        id,
        userId: `mock-doc-user-${Date.now()}`,
        schedules: [1, 2, 3, 4, 5].map((dayOfWeek) => ({
          _id: `mock-sched-${id}-${dayOfWeek}`,
          doctor: id,
          dayOfWeek,
          startTime: "09:00",
          endTime: "17:00",
          breakPeriods: [{ startTime: "12:30", endTime: "13:30" }],
          appointmentDurationMinutes: doctor.consultationDurationMinutes || 30,
          maxAppointmentsPerDay: 12,
          isActive: true
        }))
      };
      setMockDoctors((prev) => [created, ...prev]);
      return created;
    },
    []
  );
  const updateMockDoctor = useCallback(
    (id, patch) => {
      let updated = null;
      setMockDoctors(
        (prev) => prev.map((doc) => {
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
    (doctorId, schedules) => {
      setMockDoctors(
        (prev) => prev.map((doc) => doc.id === doctorId ? { ...doc, schedules } : doc)
      );
    },
    []
  );
  const markMockNotificationRead = useCallback((id) => {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    setMockNotifications(
      (prev) => prev.map((n) => n._id === id ? { ...n, isRead: true, readAt: now } : n)
    );
  }, []);
  const markAllMockNotificationsRead = useCallback(() => {
    const now = (/* @__PURE__ */ new Date()).toISOString();
    setMockNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, readAt: now })));
  }, []);
  return <DataSourceContext.Provider
    value={{
      dataMode,
      isMock: dataMode === "mock",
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
      markAllMockNotificationsRead
    }}
  >
      {children}
    </DataSourceContext.Provider>;
}
function useDataSource() {
  const ctx = useContext(DataSourceContext);
  if (!ctx) {
    throw new Error("useDataSource must be used within a DataSourceProvider");
  }
  return ctx;
}
export {
  DataSourceProvider,
  useDataSource
};
