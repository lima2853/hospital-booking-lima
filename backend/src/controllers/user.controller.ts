import type { NextFunction, Request, Response } from 'express';
import { getUserProfileById } from '../services/auth.service.ts';
import {
  createDoctorByManager,
  listDoctorsForManager,
  listPatientsForManager,
  updateDoctorByManager,
  updateOwnProfile,
} from '../services/user.service.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';

export async function getOwnProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await getUserProfileById(req.user!.id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Profile retrieved',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await updateOwnProfile(req.user!.id, req.user!.role, req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Profile updated successfully',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

export async function getManagerPatients(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await listPatientsForManager({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 20,
    });
    sendSuccess(res, {
      statusCode: 200,
      message: 'Patients retrieved',
      data: { patients: result.patients },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function getManagerDoctors(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doctors = await listDoctorsForManager({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      specialty: typeof req.query.specialty === 'string' ? req.query.specialty : undefined,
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

export async function createDoctor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doctor = await createDoctorByManager(req.body);
    sendSuccess(res, {
      statusCode: 201,
      message: 'Doctor account and default schedule created',
      data: { doctor },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateDoctor(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const doctor = await updateDoctorByManager(String(req.params.doctorId), req.body);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Doctor profile updated',
      data: { doctor },
    });
  } catch (error) {
    next(error);
  }
}
