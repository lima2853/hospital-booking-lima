import type { NextFunction, Request, Response } from 'express';
import {
  getDoctorScheduleByDoctorId,
  getOwnDoctorSchedule,
  upsertDoctorSchedules,
} from '../services/schedule.service.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';

export async function getMySchedule(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await getOwnDoctorSchedule(req.user!.id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Doctor schedule retrieved',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getScheduleForDoctor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const schedules = await getDoctorScheduleByDoctorId(String(req.params.doctorId));
    sendSuccess(res, {
      statusCode: 200,
      message: 'Doctor schedule retrieved',
      data: { schedules },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateDoctorSchedule(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const schedules = await upsertDoctorSchedules(
      String(req.params.doctorId),
      req.body.schedules,
      {
        id: req.user!.id,
        role: req.user!.role === 'manager' ? 'manager' : 'doctor',
      }
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Schedule updated successfully',
      data: { schedules },
    });
  } catch (error) {
    next(error);
  }
}
