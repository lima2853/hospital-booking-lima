import type {
  Appointment,
  AppointmentReport,
  AppointmentStatus,
  DoctorDashboardSummary,
  DoctorScheduleDay,
  ManagerDashboardSummary,
  ManagerDoctorItem,
  NotificationItem,
  PatientDashboardSummary,
  PatientDirectoryItem,
} from '../types/index';

function formatOffsetDate(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function makeDefaultSchedules(doctorId: string, duration = 30): DoctorScheduleDay[] {
  return [1, 2, 3, 4, 5].map((dayOfWeek) => ({
    _id: `mock-sched-${doctorId}-${dayOfWeek}`,
    doctor: doctorId,
    dayOfWeek,
    startTime: '09:00',
    endTime: '17:00',
    breakPeriods: [{ startTime: '12:30', endTime: '13:30' }],
    appointmentDurationMinutes: duration,
    maxAppointmentsPerDay: 12,
    isActive: true,
  }));
}

export const MOCK_PATIENTS: PatientDirectoryItem[] = [
  {
    id: 'mock-pat-1',
    name: 'Awa Sowe',
    email: 'awa.sowe@teranga-demo.gm',
    accountStatus: 'active',
    createdAt: formatOffsetDate(-64) + 'T09:15:00.000Z',
    phone: '+220 712 4810',
    gender: 'female',
    appointmentCount: 5,
  },
  {
    id: 'mock-pat-2',
    name: 'Ousman Cham',
    email: 'ousman.cham@teranga-demo.gm',
    accountStatus: 'active',
    createdAt: formatOffsetDate(-52) + 'T11:30:00.000Z',
    phone: '+220 984 3341',
    gender: 'male',
    appointmentCount: 4,
  },
  {
    id: 'mock-pat-3',
    name: 'Kumba Darboe',
    email: 'kumba.darboe@teranga-demo.gm',
    accountStatus: 'active',
    createdAt: formatOffsetDate(-41) + 'T14:20:00.000Z',
    phone: '+220 345 8824',
    gender: 'female',
    appointmentCount: 3,
  },
  {
    id: 'mock-pat-4',
    name: 'Momodou Bah',
    email: 'momodou.bah@teranga-demo.gm',
    accountStatus: 'active',
    createdAt: formatOffsetDate(-34) + 'T08:45:00.000Z',
    phone: '+220 621 7703',
    gender: 'male',
    appointmentCount: 4,
  },
  {
    id: 'mock-pat-5',
    name: 'Fatou Bensouda',
    email: 'fatou.bensouda@teranga-demo.gm',
    accountStatus: 'active',
    createdAt: formatOffsetDate(-29) + 'T10:05:00.000Z',
    phone: '+220 701 5521',
    gender: 'female',
    appointmentCount: 2,
  },
  {
    id: 'mock-pat-6',
    name: 'Salifu Fatty',
    email: 'salifu.fatty@teranga-demo.gm',
    accountStatus: 'active',
    createdAt: formatOffsetDate(-22) + 'T15:10:00.000Z',
    phone: '+220 992 1408',
    gender: 'male',
    appointmentCount: 3,
  },
  {
    id: 'mock-pat-7',
    name: 'Binta Camara',
    email: 'binta.camara@teranga-demo.gm',
    accountStatus: 'active',
    createdAt: formatOffsetDate(-16) + 'T12:40:00.000Z',
    phone: '+220 318 6692',
    gender: 'female',
    appointmentCount: 2,
  },
  {
    id: 'mock-pat-8',
    name: 'Ebrima Jawara',
    email: 'ebrima.jawara@teranga-demo.gm',
    accountStatus: 'inactive',
    createdAt: formatOffsetDate(-11) + 'T09:50:00.000Z',
    phone: '+220 644 2180',
    gender: 'male',
    appointmentCount: 1,
  },
];

export const MOCK_DOCTORS: ManagerDoctorItem[] = [
  {
    id: 'mock-doc-1',
    userId: 'mock-doc-user-1',
    name: 'Dr. Fatoumatta Touray',
    email: 'dr.touray@teranga.med',
    specialty: 'Cardiology',
    qualifications: 'MBBS, MRCP, FACC',
    yearsOfExperience: 14,
    bio: 'Consultant cardiologist focusing on preventive heart screening and hypertension care.',
    consultationDurationMinutes: 30,
    availabilityStatus: 'available',
    accountStatus: 'active',
    schedules: makeDefaultSchedules('mock-doc-1', 30),
  },
  {
    id: 'mock-doc-2',
    userId: 'mock-doc-user-2',
    name: 'Dr. Lamin Jallow',
    email: 'dr.jallow@teranga.med',
    specialty: 'Pediatrics',
    qualifications: 'MBBS, FWACP',
    yearsOfExperience: 11,
    bio: 'Outpatient pediatric specialist covering growth monitoring, immunization, and family care.',
    consultationDurationMinutes: 30,
    availabilityStatus: 'available',
    accountStatus: 'active',
    schedules: makeDefaultSchedules('mock-doc-2', 30),
  },
  {
    id: 'mock-doc-3',
    userId: 'mock-doc-user-3',
    name: 'Dr. Mariama Njie',
    email: 'dr.njie@teranga.med',
    specialty: 'Maternal & Antenatal Care',
    qualifications: 'MBBS, MRCOG',
    yearsOfExperience: 12,
    bio: 'Senior obstetrician guiding prenatal clinics and postnatal maternal recovery.',
    consultationDurationMinutes: 30,
    availabilityStatus: 'available',
    accountStatus: 'active',
    schedules: makeDefaultSchedules('mock-doc-3', 30),
  },
  {
    id: 'mock-doc-4',
    userId: 'mock-doc-user-4',
    name: 'Dr. Ebrima Ceesay',
    email: 'dr.ceesay@teranga.med',
    specialty: 'General Medicine',
    qualifications: 'MBBS, MSc Public Health',
    yearsOfExperience: 9,
    bio: 'Outpatient physician handling general consultations, chronic disease follow-up, and reports.',
    consultationDurationMinutes: 30,
    availabilityStatus: 'available',
    accountStatus: 'active',
    schedules: makeDefaultSchedules('mock-doc-4', 30),
  },
  {
    id: 'mock-doc-5',
    userId: 'mock-doc-user-5',
    name: 'Dr. Modou Bojang',
    email: 'dr.bojang@teranga.med',
    specialty: 'Optical & Eye Care',
    qualifications: 'MBBS, DO',
    yearsOfExperience: 8,
    bio: 'Ophthalmologist providing vision assessments, glaucoma screening, and eye consultations.',
    consultationDurationMinutes: 30,
    availabilityStatus: 'unavailable',
    accountStatus: 'active',
    schedules: makeDefaultSchedules('mock-doc-5', 30),
  },
];

function buildMockAppointment(
  idx: number,
  ref: string,
  patient: PatientDirectoryItem,
  doctor: ManagerDoctorItem,
  dateOffset: number,
  startTime: string,
  endTime: string,
  status: AppointmentStatus,
  reason: string
): Appointment {
  const appointmentDate = formatOffsetDate(dateOffset);
  const createdAt = formatOffsetDate(dateOffset - 2) + 'T09:00:00.000Z';
  const statusHistory: Appointment['statusHistory'] = [
    {
      status: 'Pending',
      changedBy: patient.id,
      changedByRole: 'patient',
      note: 'Appointment request submitted',
      changedAt: createdAt,
    },
  ];
  if (status !== 'Pending') {
    statusHistory.push({
      status,
      changedBy: doctor.userId,
      changedByRole: status === 'Cancelled' ? 'patient' : 'doctor',
      note:
        status === 'Approved'
          ? 'Slot confirmed by physician'
          : status === 'Completed'
            ? 'Consultation completed'
            : status === 'Rejected'
              ? 'Clinic schedule conflict'
              : status === 'No-show'
                ? 'Patient did not attend scheduled slot'
                : 'Cancelled by patient',
      changedAt: formatOffsetDate(dateOffset - 1) + 'T14:30:00.000Z',
    });
  }

  return {
    _id: `mock-appt-${idx}`,
    bookingReference: ref,
    patient: { _id: patient.id, name: patient.name, email: patient.email },
    doctor: {
      _id: doctor.id,
      specialty: doctor.specialty,
      qualifications: doctor.qualifications,
      consultationDurationMinutes: doctor.consultationDurationMinutes,
      user: { _id: doctor.userId, name: doctor.name, email: doctor.email },
    },
    appointmentDate,
    startTime,
    endTime,
    status,
    reason,
    rejectionReason: status === 'Rejected' ? 'Doctor attending outreach clinic' : undefined,
    statusHistory,
    createdAt,
    updatedAt: statusHistory[statusHistory.length - 1].changedAt,
  };
}

export const INITIAL_MOCK_APPOINTMENTS: Appointment[] = [
  buildMockAppointment(1, 'MED-2026-841201', MOCK_PATIENTS[0], MOCK_DOCTORS[0], 0, '09:30', '10:00', 'Pending', 'Routine blood pressure review and ECG follow-up'),
  buildMockAppointment(2, 'MED-2026-841202', MOCK_PATIENTS[1], MOCK_DOCTORS[0], 0, '10:30', '11:00', 'Approved', 'Post-medication cardiac checkup'),
  buildMockAppointment(3, 'MED-2026-841203', MOCK_PATIENTS[2], MOCK_DOCTORS[1], 0, '11:00', '11:30', 'Approved', 'Child wellness & vaccination visit'),
  buildMockAppointment(4, 'MED-2026-841204', MOCK_PATIENTS[3], MOCK_DOCTORS[3], 1, '09:00', '09:30', 'Pending', 'General consultation for persistent fatigue'),
  buildMockAppointment(5, 'MED-2026-841205', MOCK_PATIENTS[4], MOCK_DOCTORS[2], 2, '14:00', '14:30', 'Pending', 'Second-trimester antenatal screening'),
  buildMockAppointment(6, 'MED-2026-841206', MOCK_PATIENTS[0], MOCK_DOCTORS[2], 3, '10:00', '10:30', 'Approved', 'Maternal health follow-up consultation'),
  buildMockAppointment(7, 'MED-2026-841207', MOCK_PATIENTS[5], MOCK_DOCTORS[1], -1, '09:30', '10:00', 'Completed', 'Pediatric fever follow-up'),
  buildMockAppointment(8, 'MED-2026-841208', MOCK_PATIENTS[6], MOCK_DOCTORS[0], -1, '11:30', '12:00', 'Completed', 'Chest discomfort evaluation'),
  buildMockAppointment(9, 'MED-2026-841209', MOCK_PATIENTS[0], MOCK_DOCTORS[3], -2, '15:00', '15:30', 'Completed', 'Annual physical examination'),
  buildMockAppointment(10, 'MED-2026-841210', MOCK_PATIENTS[1], MOCK_DOCTORS[3], -2, '10:00', '10:30', 'No-show', 'Blood glucose monitoring check'),
  buildMockAppointment(11, 'MED-2026-841211', MOCK_PATIENTS[2], MOCK_DOCTORS[4], -3, '14:30', '15:00', 'Cancelled', 'Routine eye examination'),
  buildMockAppointment(12, 'MED-2026-841212', MOCK_PATIENTS[3], MOCK_DOCTORS[0], -4, '16:00', '16:30', 'Completed', 'Cholesterol report review'),
  buildMockAppointment(13, 'MED-2026-841213', MOCK_PATIENTS[7], MOCK_DOCTORS[4], -5, '09:00', '09:30', 'Rejected', 'Prescription lens consultation'),
  buildMockAppointment(14, 'MED-2026-841214', MOCK_PATIENTS[5], MOCK_DOCTORS[2], -6, '11:00', '11:30', 'Completed', 'Family consultation and referral'),
];

export const INITIAL_MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    _id: 'mock-notif-1',
    recipient: 'mock-user',
    type: 'appointment_requested',
    title: 'New appointment request (MED-2026-841201)',
    message: 'Awa Sowe requested a Cardiology slot with Dr. Fatoumatta Touray for today at 09:30.',
    isRead: false,
    createdAt: new Date(Date.now() - 25 * 60_000).toISOString(),
  },
  {
    _id: 'mock-notif-2',
    recipient: 'mock-user',
    type: 'appointment_approved',
    title: 'Appointment approved (MED-2026-841202)',
    message: 'Ousman Cham’s visit with Dr. Fatoumatta Touray at 10:30 has been confirmed.',
    isRead: false,
    createdAt: new Date(Date.now() - 2 * 3600_000).toISOString(),
  },
  {
    _id: 'mock-notif-3',
    recipient: 'mock-user',
    type: 'appointment_completed',
    title: 'Appointment completed (MED-2026-841207)',
    message: 'Salifu Fatty’s Pediatrics consultation was marked completed.',
    isRead: true,
    createdAt: new Date(Date.now() - 24 * 3600_000).toISOString(),
  },
  {
    _id: 'mock-notif-4',
    recipient: 'mock-user',
    type: 'schedule_updated',
    title: 'Clinic schedule updated',
    message: 'Dr. Mariama Njie’s weekly antenatal hours were refreshed.',
    isRead: true,
    createdAt: new Date(Date.now() - 48 * 3600_000).toISOString(),
  },
];

export function filterMockPatients(search?: string): PatientDirectoryItem[] {
  const q = search?.trim().toLowerCase() || '';
  if (!q) return MOCK_PATIENTS;
  return MOCK_PATIENTS.filter(
    (p) => p.name.toLowerCase().includes(q) || p.email.toLowerCase().includes(q)
  );
}

export function filterMockDoctors(doctors: ManagerDoctorItem[], search?: string): ManagerDoctorItem[] {
  const q = search?.trim().toLowerCase() || '';
  if (!q) return doctors;
  return doctors.filter(
    (d) =>
      d.name.toLowerCase().includes(q) ||
      d.email.toLowerCase().includes(q) ||
      d.specialty.toLowerCase().includes(q)
  );
}

export function filterMockAppointments(
  appointments: Appointment[],
  filters?: {
    status?: string;
    doctorId?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
  }
): Appointment[] {
  const searchLower = filters?.search?.trim().toLowerCase() || '';
  return appointments.filter((a) => {
    if (filters?.status && filters.status !== 'all' && a.status !== filters.status) return false;
    if (filters?.doctorId && filters.doctorId !== 'all' && a.doctor._id !== filters.doctorId)
      return false;
    if (filters?.dateFrom && a.appointmentDate < filters.dateFrom) return false;
    if (filters?.dateTo && a.appointmentDate > filters.dateTo) return false;
    if (searchLower && !a.bookingReference.toLowerCase().includes(searchLower)) return false;
    return true;
  });
}

function emptyStatusCounts(): Record<AppointmentStatus, number> {
  return {
    Pending: 0,
    Approved: 0,
    Rejected: 0,
    Cancelled: 0,
    Completed: 0,
    'No-show': 0,
  };
}

export function buildMockManagerDashboard(
  appointments: Appointment[] = INITIAL_MOCK_APPOINTMENTS,
  doctors: ManagerDoctorItem[] = MOCK_DOCTORS,
  patients: PatientDirectoryItem[] = MOCK_PATIENTS,
  unreadNotifications = 2
): ManagerDashboardSummary {
  const today = formatOffsetDate(0);
  const statusCounts = emptyStatusCounts();
  const byDoctor = new Map<
    string,
    ManagerDashboardSummary['doctorActivity'][number]
  >();
  const byDay = new Map<string, { date: string; total: number; completed: number; cancelled: number }>();

  for (const a of appointments) {
    statusCounts[a.status] += 1;
    const dId = a.doctor._id;
    const existing = byDoctor.get(dId) || {
      doctorId: dId,
      name: a.doctor.user.name,
      specialty: a.doctor.specialty,
      total: 0,
      pending: 0,
      approved: 0,
      completed: 0,
      cancelled: 0,
      noShow: 0,
    };
    existing.total += 1;
    if (a.status === 'Pending') existing.pending += 1;
    if (a.status === 'Approved') existing.approved += 1;
    if (a.status === 'Completed') existing.completed += 1;
    if (a.status === 'Cancelled') existing.cancelled += 1;
    if (a.status === 'No-show') existing.noShow += 1;
    byDoctor.set(dId, existing);

    const day = byDay.get(a.appointmentDate) || {
      date: a.appointmentDate,
      total: 0,
      completed: 0,
      cancelled: 0,
    };
    day.total += 1;
    if (a.status === 'Completed') day.completed += 1;
    if (a.status === 'Cancelled') day.cancelled += 1;
    byDay.set(a.appointmentDate, day);
  }

  return {
    role: 'manager',
    today,
    unreadNotifications,
    metrics: {
      totalPatients: patients.length,
      totalDoctors: doctors.length,
      activeDoctors: doctors.filter((d) => d.accountStatus === 'active').length,
      totalAppointments: appointments.length,
      todaysAppointments: appointments.filter((a) => a.appointmentDate === today).length,
      pendingCount: statusCounts.Pending,
      approvedCount: statusCounts.Approved,
      completedCount: statusCounts.Completed,
      cancelledCount: statusCounts.Cancelled,
      rejectedCount: statusCounts.Rejected,
      noShowCount: statusCounts['No-show'],
    },
    statusCounts,
    dailyTrend: Array.from(byDay.values()).sort((a, b) => a.date.localeCompare(b.date)),
    doctorActivity: Array.from(byDoctor.values()).sort((a, b) => b.total - a.total),
    recentAppointments: appointments.slice(0, 6),
  };
}

export function buildMockDoctorDashboard(
  appointments: Appointment[] = INITIAL_MOCK_APPOINTMENTS,
  unreadNotifications = 2
): DoctorDashboardSummary {
  const today = formatOffsetDate(0);
  const statusCounts = emptyStatusCounts();
  for (const a of appointments) {
    statusCounts[a.status] += 1;
  }
  const todaysAppointments = appointments.filter((a) => a.appointmentDate === today);
  const pendingRequests = appointments.filter((a) => a.status === 'Pending');
  const upcomingAppointments = appointments.filter(
    (a) => a.appointmentDate >= today && (a.status === 'Pending' || a.status === 'Approved')
  );

  return {
    role: 'doctor',
    today,
    unreadNotifications,
    doctorProfileId: MOCK_DOCTORS[0].id,
    metrics: {
      totalAppointments: appointments.length,
      todayCount: todaysAppointments.length,
      pendingCount: statusCounts.Pending,
      approvedCount: statusCounts.Approved,
      completedCount: statusCounts.Completed,
      noShowCount: statusCounts['No-show'],
    },
    statusCounts,
    todaysAppointments,
    pendingRequests,
    upcomingAppointments,
  };
}

export function buildMockPatientDashboard(
  appointments: Appointment[] = INITIAL_MOCK_APPOINTMENTS,
  unreadNotifications = 2
): PatientDashboardSummary {
  const today = formatOffsetDate(0);
  const mine = appointments.filter((a) => a.patient._id === MOCK_PATIENTS[0].id);
  const statusCounts = emptyStatusCounts();
  for (const a of mine) {
    statusCounts[a.status] += 1;
  }
  const upcomingAppointments = mine.filter(
    (a) => a.appointmentDate >= today && (a.status === 'Pending' || a.status === 'Approved')
  );

  return {
    role: 'patient',
    today,
    unreadNotifications,
    metrics: {
      totalAppointments: mine.length,
      upcomingCount: upcomingAppointments.length,
      pendingCount: statusCounts.Pending,
      approvedCount: statusCounts.Approved,
      completedCount: statusCounts.Completed,
      cancelledCount: statusCounts.Cancelled,
    },
    statusCounts,
    upcomingAppointments,
    recentAppointments: mine.slice(0, 5),
  };
}

export function buildMockAppointmentsReport(
  appointments: Appointment[],
  filters?: {
    dateFrom?: string;
    dateTo?: string;
    doctorId?: string;
    status?: string;
  }
): AppointmentReport {
  const filtered = filterMockAppointments(appointments, filters);
  const summary = {
    total: filtered.length,
    Pending: 0,
    Approved: 0,
    Rejected: 0,
    Cancelled: 0,
    Completed: 0,
    'No-show': 0,
  };
  const dailyMap = new Map<string, number>();
  const monthlyMap = new Map<string, number>();
  const docMap = new Map<string, AppointmentReport['byDoctor'][number]>();

  for (const a of filtered) {
    summary[a.status] += 1;
    dailyMap.set(a.appointmentDate, (dailyMap.get(a.appointmentDate) || 0) + 1);
    const month = a.appointmentDate.slice(0, 7);
    monthlyMap.set(month, (monthlyMap.get(month) || 0) + 1);
    const existing = docMap.get(a.doctor._id) || {
      doctorId: a.doctor._id,
      doctorName: a.doctor.user.name,
      specialty: a.doctor.specialty,
      total: 0,
      completed: 0,
      cancelled: 0,
      rejected: 0,
      noShow: 0,
    };
    existing.total += 1;
    if (a.status === 'Completed') existing.completed += 1;
    if (a.status === 'Cancelled') existing.cancelled += 1;
    if (a.status === 'Rejected') existing.rejected += 1;
    if (a.status === 'No-show') existing.noShow += 1;
    docMap.set(a.doctor._id, existing);
  }

  return {
    summary,
    dailyTotals: Array.from(dailyMap.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    monthlyTotals: Array.from(monthlyMap.entries())
      .map(([month, count]) => ({ month, count }))
      .sort((a, b) => a.month.localeCompare(b.month)),
    byDoctor: Array.from(docMap.values()).sort((a, b) => b.total - a.total),
    appointments: filtered,
  };
}

function escapeCsvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function downloadMockAppointmentsCsv(report: AppointmentReport): void {
  const headers = ['Reference', 'Patient', 'Doctor', 'Specialty', 'Date', 'Start', 'End', 'Status'];
  const rows = report.appointments.map((a) =>
    [
      a.bookingReference,
      a.patient.name,
      a.doctor.user.name,
      a.doctor.specialty,
      a.appointmentDate,
      a.startTime,
      a.endTime,
      a.status,
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `teranga-mock-appointments-${formatOffsetDate(0)}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
