import {
  Appointment,
  APPOINTMENT_STATUSES,
  type AppointmentStatus,
} from '../models/Appointment.model.ts';
import { DoctorProfile } from '../models/DoctorProfile.model.ts';
import { Notification } from '../models/Notification.model.ts';
import { User, type UserRole } from '../models/User.model.ts';
import { getTodayDateString } from './schedule.service.ts';

function buildEmptyStatusCounts(): Record<AppointmentStatus, number> {
  return {
    Pending: 0,
    Approved: 0,
    Rejected: 0,
    Cancelled: 0,
    Completed: 0,
    'No-show': 0,
  };
}

export async function getDashboardSummaryForActor(actor: { id: string; role: UserRole }) {
  const todayStr = getTodayDateString();
  const unreadNotifications = await Notification.countDocuments({
    recipient: actor.id,
    isRead: false,
  });

  if (actor.role === 'patient') {
    const [statusAgg, upcomingAppointments, recentAppointments] = await Promise.all([
      Appointment.aggregate([
        { $match: { patient: new (await import('mongoose')).Types.ObjectId(actor.id) } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Appointment.find({
        patient: actor.id,
        appointmentDate: { $gte: todayStr },
        status: { $in: ['Pending', 'Approved'] },
      })
        .sort({ appointmentDate: 1, startTime: 1 })
        .limit(5)
        .populate({
          path: 'doctor',
          select: 'specialty qualifications user',
          populate: { path: 'user', select: 'name' },
        })
        .lean(),
      Appointment.find({ patient: actor.id })
        .sort({ createdAt: -1 })
        .limit(6)
        .populate({
          path: 'doctor',
          select: 'specialty qualifications user',
          populate: { path: 'user', select: 'name' },
        })
        .lean(),
    ]);

    const statusCounts = buildEmptyStatusCounts();
    let totalAppointments = 0;
    for (const row of statusAgg as Array<{ _id: AppointmentStatus; count: number }>) {
      statusCounts[row._id] = row.count;
      totalAppointments += row.count;
    }

    return {
      role: 'patient',
      today: todayStr,
      unreadNotifications,
      metrics: {
        totalAppointments,
        upcomingCount: upcomingAppointments.length,
        pendingCount: statusCounts.Pending,
        approvedCount: statusCounts.Approved,
        completedCount: statusCounts.Completed,
        cancelledCount: statusCounts.Cancelled,
      },
      statusCounts,
      upcomingAppointments,
      recentAppointments,
    };
  }

  if (actor.role === 'doctor') {
    const doctor = await DoctorProfile.findOne({ user: actor.id }).lean();
    if (!doctor) {
      return {
        role: 'doctor',
        today: todayStr,
        unreadNotifications,
        metrics: {
          totalAppointments: 0,
          todayCount: 0,
          pendingCount: 0,
          approvedCount: 0,
          completedCount: 0,
          noShowCount: 0,
        },
        statusCounts: buildEmptyStatusCounts(),
        todaysAppointments: [],
        pendingRequests: [],
        upcomingAppointments: [],
      };
    }

    const [statusAgg, todaysAppointments, pendingRequests, upcomingAppointments] =
      await Promise.all([
        Appointment.aggregate([
          { $match: { doctor: doctor._id } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Appointment.find({
          doctor: doctor._id,
          appointmentDate: todayStr,
          status: { $in: ['Pending', 'Approved', 'Completed', 'No-show'] },
        })
          .sort({ startTime: 1 })
          .populate({ path: 'patient', select: 'name email' })
          .lean(),
        Appointment.find({
          doctor: doctor._id,
          status: 'Pending',
        })
          .sort({ appointmentDate: 1, startTime: 1 })
          .limit(8)
          .populate({ path: 'patient', select: 'name email' })
          .lean(),
        Appointment.find({
          doctor: doctor._id,
          appointmentDate: { $gt: todayStr },
          status: 'Approved',
        })
          .sort({ appointmentDate: 1, startTime: 1 })
          .limit(6)
          .populate({ path: 'patient', select: 'name email' })
          .lean(),
      ]);

    const statusCounts = buildEmptyStatusCounts();
    let totalAppointments = 0;
    for (const row of statusAgg as Array<{ _id: AppointmentStatus; count: number }>) {
      statusCounts[row._id] = row.count;
      totalAppointments += row.count;
    }

    return {
      role: 'doctor',
      today: todayStr,
      unreadNotifications,
      doctorProfileId: doctor._id.toString(),
      metrics: {
        totalAppointments,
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

  // Manager dashboard
  const [
    totalPatients,
    totalDoctors,
    activeDoctors,
    statusAgg,
    todaysCount,
    recentAppointments,
    dailyTrendAgg,
    doctorActivityAgg,
  ] = await Promise.all([
    User.countDocuments({ role: 'patient' }),
    DoctorProfile.countDocuments({}),
    DoctorProfile.countDocuments({ accountStatus: 'active' }),
    Appointment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Appointment.countDocuments({ appointmentDate: todayStr }),
    Appointment.find({})
      .sort({ createdAt: -1 })
      .limit(8)
      .populate({ path: 'patient', select: 'name email' })
      .populate({
        path: 'doctor',
        select: 'specialty user',
        populate: { path: 'user', select: 'name' },
      })
      .lean(),
    Appointment.aggregate([
      {
        $group: {
          _id: '$appointmentDate',
          total: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
          },
          cancelled: {
            $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
    Appointment.aggregate([
      {
        $group: {
          _id: '$doctor',
          total: { $sum: 1 },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] } },
          noShow: { $sum: { $cond: [{ $eq: ['$status', 'No-show'] }, 1, 0] } },
        },
      },
      {
        $lookup: {
          from: 'doctorprofiles',
          localField: '_id',
          foreignField: '_id',
          as: 'doctorProfile',
        },
      },
      { $unwind: '$doctorProfile' },
      {
        $lookup: {
          from: 'users',
          localField: 'doctorProfile.user',
          foreignField: '_id',
          as: 'doctorUser',
        },
      },
      { $unwind: '$doctorUser' },
      {
        $project: {
          doctorId: '$_id',
          name: '$doctorUser.name',
          specialty: '$doctorProfile.specialty',
          total: 1,
          pending: 1,
          approved: 1,
          completed: 1,
          cancelled: 1,
          noShow: 1,
        },
      },
      { $sort: { total: -1 } },
    ]),
  ]);

  const statusCounts = buildEmptyStatusCounts();
  let totalAppointments = 0;
  for (const row of statusAgg as Array<{ _id: AppointmentStatus; count: number }>) {
    statusCounts[row._id] = row.count;
    totalAppointments += row.count;
  }

  return {
    role: 'manager',
    today: todayStr,
    unreadNotifications,
    metrics: {
      totalPatients,
      totalDoctors,
      activeDoctors,
      totalAppointments,
      todaysAppointments: todaysCount,
      pendingCount: statusCounts.Pending,
      approvedCount: statusCounts.Approved,
      completedCount: statusCounts.Completed,
      cancelledCount: statusCounts.Cancelled,
      rejectedCount: statusCounts.Rejected,
      noShowCount: statusCounts['No-show'],
    },
    statusCounts,
    dailyTrend: dailyTrendAgg.map((d: { _id: string; total: number; completed: number; cancelled: number }) => ({
      date: d._id,
      total: d.total,
      completed: d.completed,
      cancelled: d.cancelled,
    })),
    doctorActivity: doctorActivityAgg,
    recentAppointments,
  };
}

export async function generateAppointmentReport(filters: {
  dateFrom?: string;
  dateTo?: string;
  doctorId?: string;
  status?: string;
}) {
  const match: Record<string, unknown> = {};

  if (filters.dateFrom || filters.dateTo) {
    const range: Record<string, string> = {};
    if (filters.dateFrom) range.$gte = filters.dateFrom;
    if (filters.dateTo) range.$lte = filters.dateTo;
    match.appointmentDate = range;
  }
  if (filters.doctorId && filters.doctorId !== 'all') {
    const { Types } = await import('mongoose');
    if (Types.ObjectId.isValid(filters.doctorId)) {
      match.doctor = new Types.ObjectId(filters.doctorId);
    }
  }
  if (
    filters.status &&
    filters.status !== 'all' &&
    APPOINTMENT_STATUSES.includes(filters.status as AppointmentStatus)
  ) {
    match.status = filters.status;
  }

  const [appointments, statusAgg, dailyTotals, monthlyTotals, doctorTotals] =
    await Promise.all([
      Appointment.find(match)
        .sort({ appointmentDate: -1, startTime: 1 })
        .limit(500)
        .populate({ path: 'patient', select: 'name email' })
        .populate({
          path: 'doctor',
          select: 'specialty user',
          populate: { path: 'user', select: 'name' },
        })
        .lean(),
      Appointment.aggregate([
        { $match: match },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Appointment.aggregate([
        { $match: match },
        { $group: { _id: '$appointmentDate', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Appointment.aggregate([
        { $match: match },
        {
          $group: {
            _id: { $substrBytes: ['$appointmentDate', 0, 7] },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Appointment.aggregate([
        { $match: match },
        {
          $group: {
            _id: '$doctor',
            total: { $sum: 1 },
            completed: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
            cancelled: { $sum: { $cond: [{ $eq: ['$status', 'Cancelled'] }, 1, 0] } },
            rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
            noShow: { $sum: { $cond: [{ $eq: ['$status', 'No-show'] }, 1, 0] } },
          },
        },
        {
          $lookup: {
            from: 'doctorprofiles',
            localField: '_id',
            foreignField: '_id',
            as: 'doctorProfile',
          },
        },
        { $unwind: '$doctorProfile' },
        {
          $lookup: {
            from: 'users',
            localField: 'doctorProfile.user',
            foreignField: '_id',
            as: 'doctorUser',
          },
        },
        { $unwind: '$doctorUser' },
        {
          $project: {
            doctorId: '$_id',
            doctorName: '$doctorUser.name',
            specialty: '$doctorProfile.specialty',
            total: 1,
            completed: 1,
            cancelled: 1,
            rejected: 1,
            noShow: 1,
          },
        },
        { $sort: { total: -1 } },
      ]),
    ]);

  const statusCounts = buildEmptyStatusCounts();
  let total = 0;
  for (const row of statusAgg as Array<{ _id: AppointmentStatus; count: number }>) {
    statusCounts[row._id] = row.count;
    total += row.count;
  }

  return {
    summary: {
      total,
      ...statusCounts,
    },
    dailyTotals: dailyTotals.map((d: { _id: string; count: number }) => ({
      date: d._id,
      count: d.count,
    })),
    monthlyTotals: monthlyTotals.map((m: { _id: string; count: number }) => ({
      month: m._id,
      count: m.count,
    })),
    byDoctor: doctorTotals,
    appointments,
  };
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function generateAppointmentsCsv(filters: {
  dateFrom?: string;
  dateTo?: string;
  doctorId?: string;
  status?: string;
}): Promise<string> {
  const report = await generateAppointmentReport(filters);
  const headers = [
    'Booking Reference',
    'Date',
    'Start Time',
    'End Time',
    'Status',
    'Patient Name',
    'Patient Email',
    'Doctor Name',
    'Specialty',
    'Reason',
  ];

  const rows = report.appointments.map((appt) => {
    const patient = appt.patient as unknown as { name?: string; email?: string } | null;
    const doctor = appt.doctor as unknown as {
      specialty?: string;
      user?: { name?: string };
    } | null;

    return [
      appt.bookingReference,
      appt.appointmentDate,
      appt.startTime,
      appt.endTime,
      appt.status,
      patient?.name || '',
      patient?.email || '',
      doctor?.user?.name || '',
      doctor?.specialty || '',
      appt.reason || '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });

  return [headers.map(escapeCsvCell).join(','), ...rows].join('\n');
}
