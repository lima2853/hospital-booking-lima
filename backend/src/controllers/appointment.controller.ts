import type { NextFunction, Request, Response } from 'express';
import {
  approveAppointment,
  cancelAppointment,
  createAppointmentRequest,
  getAppointmentByIdForActor,
  listAppointmentsForActor,
  markAppointmentCompleted,
  markAppointmentNoShow,
  rejectAppointment,
  verifyAppointmentByReference,
} from '../services/appointment.service.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';

export async function createAppointment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await createAppointmentRequest(req.user!.id, req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Appointment request submitted successfully',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAppointments(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listAppointmentsForActor(req.user!, {
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      doctorId: typeof req.query.doctorId === 'string' ? req.query.doctorId : undefined,
      dateFrom: typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
      dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointments retrieved',
      data: { appointments: result.appointments },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function verifyReference(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await verifyAppointmentByReference(
      String(req.params.bookingReference),
      req.user!
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Booking reference verified',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAppointmentById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await getAppointmentByIdForActor(
      String(req.params.id),
      req.user!
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointment details retrieved',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}

export async function approve(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await approveAppointment(
      String(req.params.id),
      req.user!,
      req.body?.note
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointment approved',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}

export async function reject(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await rejectAppointment(
      String(req.params.id),
      req.user!,
      req.body?.rejectionReason
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointment rejected',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}

export async function cancel(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await cancelAppointment(
      String(req.params.id),
      req.user!,
      req.body?.reason
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointment cancelled',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}

export async function complete(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await markAppointmentCompleted(
      String(req.params.id),
      req.user!
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointment marked as completed',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}

export async function noShow(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const appointment = await markAppointmentNoShow(
      String(req.params.id),
      req.user!
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointment marked as no-show',
      data: { appointment },
    });
  } catch (error) {
    next(error);
  }
}
