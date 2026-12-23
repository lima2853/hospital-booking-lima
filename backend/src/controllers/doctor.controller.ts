import type { NextFunction, Request, Response } from 'express';
import {
  computeAvailableSlotsForDoctor,
  getDoctorDetailsById,
  listDistinctSpecialties,
  listPublicDoctors,
} from '../services/schedule.service.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';

export async function getDoctors(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doctors = await listPublicDoctors({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      specialty: typeof req.query.specialty === 'string' ? req.query.specialty : undefined,
      availabilityStatus:
        typeof req.query.availabilityStatus === 'string'
          ? req.query.availabilityStatus
          : undefined,
    });
    sendSuccess(res, {
      statusCode: 200,
      message: 'Doctors retrieved',
      data: { doctors },
    });
  } catch (error) {
    next(error);
  }
}

export async function getSpecialties(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const specialties = await listDistinctSpecialties();
    sendSuccess(res, {
      statusCode: 200,
      message: 'Specialties retrieved',
      data: { specialties },
    });
  } catch (error) {
    next(error);
  }
}

export async function getDoctorById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doctor = await getDoctorDetailsById(String(req.params.doctorId));
    sendSuccess(res, {
      statusCode: 200,
      message: 'Doctor profile retrieved',
      data: { doctor },
    });
  } catch (error) {
    next(error);
  }
}

export async function getAvailableSlots(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await computeAvailableSlotsForDoctor(
      String(req.params.doctorId),
      String(req.query.date)
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Available appointment slots computed',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
