import { env } from '../config/env.ts';
import {
  Appointment,
  type AppointmentStatus,
  type IAppointment,
} from '../models/Appointment.model.ts';
import { DoctorProfile } from '../models/DoctorProfile.model.ts';
import type { UserRole } from '../models/User.model.ts';
import { ApiError } from '../utils/ApiError.ts';
import { generateBookingReference } from '../utils/bookingRef.ts';
import { createNotification } from './notification.service.ts';
import { computeAvailableSlotsForDoctor } from './schedule.service.ts';
import type { CreateAppointmentInput } from '../validators/appointment.validator.ts';

export const VALID_APPOINTMENT_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  Pending: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Completed', 'No-show', 'Cancelled'],
  Rejected: [],
  Cancelled: [],
  Completed: [],
  'No-show': [],
};

export function assertValidTransition(
  currentStatus: AppointmentStatus,
  nextStatus: AppointmentStatus
): void {
  const allowed = VALID_APPOINTMENT_TRANSITIONS[currentStatus] || [];
  if (!allowed.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Cannot transition appointment from "${currentStatus}" to "${nextStatus}"`
    );
  }
}

function populateAppointmentQuery(query: ReturnType<typeof Appointment.findOne>) {
  return query
    .populate({
      path: 'patient',
      select: 'name email',
    })
    .populate({
      path: 'doctor',
      select: 'specialty qualifications consultationDurationMinutes user',
      populate: {
        path: 'user',
        select: 'name email',
      },
    });
}

function formatAppointmentResponse(doc: IAppointment | Record<string, unknown>) {
  return doc;
}

export async function createAppointmentRequest(
  patientUserId: string,
  input: CreateAppointmentInput
) {
  const availability = await computeAvailableSlotsForDoctor(
    input.doctorId,
    input.appointmentDate
  );

  const matchingSlot = availability.slots.find((slot) => slot.startTime === input.startTime);
  if (!matchingSlot) {
    throw new ApiError(
      409,
      availability.reason || 'The selected appointment slot is no longer available'
    );
  }

  const doctor = await DoctorProfile.findById(input.doctorId).populate({
    path: 'user',
    select: 'name email',
  });
  if (!doctor || doctor.accountStatus !== 'active') {
    throw new ApiError(404, 'Active doctor not found');
  }

  let created: IAppointment | null = null;
  let attempts = 0;

  while (!created && attempts < 5) {
    attempts += 1;
    const bookingReference = generateBookingReference();
    try {
      created = await Appointment.create({
        bookingReference,
        patient: patientUserId,
        doctor: doctor._id,
        appointmentDate: input.appointmentDate,
        startTime: matchingSlot.startTime,
        endTime: matchingSlot.endTime,
        status: 'Pending',
        reason: input.reason || '',
        statusHistory: [
          {
            status: 'Pending',
            changedBy: patientUserId,
            changedByRole: 'patient',
            note: 'Appointment request submitted',
            changedAt: new Date(),
          },
        ],
      });
    } catch (err) {
      const mongoErr = err as { code?: number; keyPattern?: Record<string, unknown> };
      if (mongoErr?.code === 11000 && mongoErr?.keyPattern?.bookingReference) {
        continue;
      }
      if (mongoErr?.code === 11000) {
        throw new ApiError(409, 'The selected appointment slot is no longer available');
      }
      throw err;
    }
  }

  if (!created) {
    throw new ApiError(500, 'Could not generate a unique booking reference. Please try again.');
  }

  const doctorUserObj = doctor.user as unknown as {
    _id: { toString(): string };
    name: string;
  };

  await Promise.all([
    createNotification({
      recipientId: patientUserId,
      type: 'appointment_requested',
      title: `Booking request received (${created.bookingReference})`,
      message: `Your appointment request with ${doctorUserObj.name} on ${created.appointmentDate} at ${created.startTime} is pending review.`,
      relatedAppointmentId: created._id,
    }),
    createNotification({
      recipientId: doctorUserObj._id.toString(),
      type: 'appointment_requested',
      title: `New appointment request (${created.bookingReference})`,
      message: `A patient requested an appointment on ${created.appointmentDate} at ${created.startTime}.`,
      relatedAppointmentId: created._id,
    }),
  ]);

  const populated = await populateAppointmentQuery(Appointment.findById(created._id)).lean();
  return formatAppointmentResponse(populated || created);
}

export async function listAppointmentsForActor(
  actor: { id: string; role: UserRole },
  filters: {
    status?: string;
    doctorId?: string;
    dateFrom?: string;
    dateTo?: string;
    search?: string;
    page?: number;
    limit?: number;
  }
) {
  const page = Math.max(1, filters.page || 1);
  const limit = Math.min(50, Math.max(1, filters.limit || 20));
  const query: Record<string, unknown> = {};

  if (actor.role === 'patient') {
    query.patient = actor.id;
  } else if (actor.role === 'doctor') {
    const doctor = await DoctorProfile.findOne({ user: actor.id }).select('_id');
    if (!doctor) {
      return {
        appointments: [],
        meta: { page, limit, total: 0, totalPages: 1 },
      };
    }
    query.doctor = doctor._id;
  } else if (actor.role === 'manager' && filters.doctorId?.trim()) {
    query.doctor = filters.doctorId.trim();
  }

  if (filters.status && filters.status !== 'all') {
    query.status = filters.status;
  }

  if (filters.dateFrom || filters.dateTo) {
    const dateRange: Record<string, string> = {};
    if (filters.dateFrom) dateRange.$gte = filters.dateFrom;
    if (filters.dateTo) dateRange.$lte = filters.dateTo;
    query.appointmentDate = dateRange;
  }

  if (filters.search?.trim()) {
    const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.bookingReference = { $regex: escaped, $options: 'i' };
  }

  const [appointments, total] = await Promise.all([
    Appointment.find(query)
      .sort({ appointmentDate: -1, startTime: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate({ path: 'patient', select: 'name email' })
      .populate({
        path: 'doctor',
        select: 'specialty qualifications consultationDurationMinutes user',
        populate: { path: 'user', select: 'name email' },
      })
      .lean(),
    Appointment.countDocuments(query),
  ]);

  return {
    appointments,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getAppointmentWithAccessCheck(
  appointmentId: string,
  actor: { id: string; role: UserRole }
): Promise<IAppointment> {
  const appointment = await Appointment.findById(appointmentId);
  if (!appointment) {
    throw new ApiError(404, 'Appointment not found');
  }

  if (actor.role === 'patient') {
    if (appointment.patient.toString() !== actor.id) {
      throw new ApiError(403, 'You do not have permission to access this appointment');
    }
  } else if (actor.role === 'doctor') {
    const doctor = await DoctorProfile.findOne({ user: actor.id }).select('_id');
    if (!doctor || appointment.doctor.toString() !== doctor._id.toString()) {
      throw new ApiError(403, 'This appointment is not assigned to your physician profile');
    }
  }

  return appointment;
}

export async function getAppointmentByIdForActor(
  appointmentId: string,
  actor: { id: string; role: UserRole }
) {
  await getAppointmentWithAccessCheck(appointmentId, actor);
  const populated = await populateAppointmentQuery(
    Appointment.findById(appointmentId)
  ).lean();
  if (!populated) {
    throw new ApiError(404, 'Appointment not found');
  }
  return populated;
}

export async function verifyAppointmentByReference(
  bookingReference: string,
  actor: { id: string; role: UserRole }
) {
  const normalized = bookingReference.trim().toUpperCase();
  const query: Record<string, unknown> = { bookingReference: normalized };

  if (actor.role === 'doctor') {
    const doctor = await DoctorProfile.findOne({ user: actor.id }).select('_id');
    if (!doctor) {
      throw new ApiError(403, 'Doctor profile not found');
    }
    query.doctor = doctor._id;
  }

  const appointment = await populateAppointmentQuery(Appointment.findOne(query)).lean();
  if (!appointment) {
    throw new ApiError(
      404,
      actor.role === 'doctor'
        ? `No appointment assigned to you matches reference "${normalized}"`
        : `No appointment found with booking reference "${normalized}"`
    );
  }

  return appointment;
}

export async function approveAppointment(
  appointmentId: string,
  actor: { id: string; role: UserRole },
  note?: string
) {
  if (actor.role === 'patient') {
    throw new ApiError(403, 'Patients cannot approve appointments');
  }
  const appointment = await getAppointmentWithAccessCheck(appointmentId, actor);
  assertValidTransition(appointment.status, 'Approved');

  appointment.status = 'Approved';
  appointment.statusHistory.push({
    status: 'Approved',
    changedBy: actor.id as unknown as IAppointment['patient'],
    changedByRole: actor.role,
    note: note || 'Appointment approved',
    changedAt: new Date(),
  });
  await appointment.save();

  await createNotification({
    recipientId: appointment.patient,
    type: 'appointment_approved',
    title: `Appointment approved (${appointment.bookingReference})`,
    message: `Your appointment on ${appointment.appointmentDate} at ${appointment.startTime} has been approved.`,
    relatedAppointmentId: appointment._id,
  });

  return getAppointmentByIdForActor(appointmentId, actor);
}

export async function rejectAppointment(
  appointmentId: string,
  actor: { id: string; role: UserRole },
  rejectionReason?: string
) {
  if (actor.role === 'patient') {
    throw new ApiError(403, 'Patients cannot reject appointments');
  }
  const appointment = await getAppointmentWithAccessCheck(appointmentId, actor);
  assertValidTransition(appointment.status, 'Rejected');

  appointment.status = 'Rejected';
  appointment.rejectionReason = rejectionReason?.trim() || '';
  appointment.statusHistory.push({
    status: 'Rejected',
    changedBy: actor.id as unknown as IAppointment['patient'],
    changedByRole: actor.role,
    note: rejectionReason?.trim() || 'Appointment request rejected',
    changedAt: new Date(),
  });
  await appointment.save();

  await createNotification({
    recipientId: appointment.patient,
    type: 'appointment_rejected',
    title: `Appointment declined (${appointment.bookingReference})`,
    message: rejectionReason?.trim()
      ? `Your request for ${appointment.appointmentDate} at ${appointment.startTime} was declined: ${rejectionReason.trim()}`
      : `Your request for ${appointment.appointmentDate} at ${appointment.startTime} was declined.`,
    relatedAppointmentId: appointment._id,
  });

  return getAppointmentByIdForActor(appointmentId, actor);
}

export async function cancelAppointment(
  appointmentId: string,
  actor: { id: string; role: UserRole },
  reason?: string,
  now: Date = new Date()
) {
  const appointment = await getAppointmentWithAccessCheck(appointmentId, actor);
  assertValidTransition(appointment.status, 'Cancelled');

  if (actor.role === 'patient') {
    const slotDateTime = new Date(
      `${appointment.appointmentDate}T${appointment.startTime}:00`
    );
    const hoursUntilAppointment =
      (slotDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (
      appointment.status === 'Approved' &&
      hoursUntilAppointment < env.cancellationWindowHours
    ) {
      throw new ApiError(
        400,
        `Approved appointments must be cancelled at least ${env.cancellationWindowHours} hours before the scheduled start time. Please contact clinic reception.`
      );
    }
  }

  appointment.status = 'Cancelled';
  appointment.cancellationInfo = {
    cancelledBy: actor.id as unknown as IAppointment['patient'],
    cancelledByRole: actor.role,
    reason: reason?.trim() || '',
    cancelledAt: now,
  };
  appointment.statusHistory.push({
    status: 'Cancelled',
    changedBy: actor.id as unknown as IAppointment['patient'],
    changedByRole: actor.role,
    note: reason?.trim() || `Cancelled by ${actor.role}`,
    changedAt: now,
  });
  await appointment.save();

  const doctor = await DoctorProfile.findById(appointment.doctor).select('user');
  const notifications: Promise<unknown>[] = [];

  if (actor.role === 'patient') {
    notifications.push(
      createNotification({
        recipientId: appointment.patient,
        type: 'appointment_cancelled',
        title: `Appointment cancelled (${appointment.bookingReference})`,
        message: `You cancelled your appointment scheduled for ${appointment.appointmentDate} at ${appointment.startTime}.`,
        relatedAppointmentId: appointment._id,
      })
    );
    if (doctor) {
      notifications.push(
        createNotification({
          recipientId: doctor.user,
          type: 'appointment_cancelled',
          title: `Patient cancelled (${appointment.bookingReference})`,
          message: `The appointment on ${appointment.appointmentDate} at ${appointment.startTime} was cancelled by the patient.`,
          relatedAppointmentId: appointment._id,
        })
      );
    }
  } else {
    notifications.push(
      createNotification({
        recipientId: appointment.patient,
        type: 'appointment_cancelled',
        title: `Appointment cancelled (${appointment.bookingReference})`,
        message: reason?.trim()
          ? `Your appointment on ${appointment.appointmentDate} at ${appointment.startTime} was cancelled: ${reason.trim()}`
          : `Your appointment on ${appointment.appointmentDate} at ${appointment.startTime} was cancelled by the clinic.`,
        relatedAppointmentId: appointment._id,
      })
    );
  }

  await Promise.all(notifications);

  return getAppointmentByIdForActor(appointmentId, actor);
}

export async function markAppointmentCompleted(
  appointmentId: string,
  actor: { id: string; role: UserRole }
) {
  if (actor.role === 'patient') {
    throw new ApiError(403, 'Patients cannot complete appointments');
  }
  const appointment = await getAppointmentWithAccessCheck(appointmentId, actor);
  assertValidTransition(appointment.status, 'Completed');

  appointment.status = 'Completed';
  appointment.statusHistory.push({
    status: 'Completed',
    changedBy: actor.id as unknown as IAppointment['patient'],
    changedByRole: actor.role,
    note: 'Consultation completed',
    changedAt: new Date(),
  });
  await appointment.save();

  await createNotification({
    recipientId: appointment.patient,
    type: 'appointment_completed',
    title: `Appointment completed (${appointment.bookingReference})`,
    message: `Your visit on ${appointment.appointmentDate} at ${appointment.startTime} has been marked completed.`,
    relatedAppointmentId: appointment._id,
  });

  return getAppointmentByIdForActor(appointmentId, actor);
}

export async function markAppointmentNoShow(
  appointmentId: string,
  actor: { id: string; role: UserRole }
) {
  if (actor.role === 'patient') {
    throw new ApiError(403, 'Patients cannot mark appointments as no-show');
  }
  const appointment = await getAppointmentWithAccessCheck(appointmentId, actor);
  assertValidTransition(appointment.status, 'No-show');

  appointment.status = 'No-show';
  appointment.statusHistory.push({
    status: 'No-show',
    changedBy: actor.id as unknown as IAppointment['patient'],
    changedByRole: actor.role,
    note: 'Patient did not attend scheduled slot',
    changedAt: new Date(),
  });
  await appointment.save();

  await createNotification({
    recipientId: appointment.patient,
    type: 'appointment_no_show',
    title: `Missed appointment (${appointment.bookingReference})`,
    message: `Your appointment on ${appointment.appointmentDate} at ${appointment.startTime} was recorded as a no-show.`,
    relatedAppointmentId: appointment._id,
  });

  return getAppointmentByIdForActor(appointmentId, actor);
}
