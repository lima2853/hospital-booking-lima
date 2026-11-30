import type { NextFunction, Request, Response } from 'express';
import {
  generateAppointmentReport,
  generateAppointmentsCsv,
  getDashboardSummaryForActor,
} from '../services/report.service.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';

export async function getDashboardSummary(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const dashboard = await getDashboardSummaryForActor(req.user!);
    sendSuccess(res, {
      statusCode: 200,
      message: 'Dashboard metrics retrieved',
      data: dashboard,
    });
  } catch (error) {
    next(error);
  }
}

export async function getAppointmentsReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const report = await generateAppointmentReport({
      dateFrom: typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
      dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
      doctorId: typeof req.query.doctorId === 'string' ? req.query.doctorId : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });
    sendSuccess(res, {
      statusCode: 200,
      message: 'Appointment report generated',
      data: report,
    });
  } catch (error) {
    next(error);
  }
}

export async function exportAppointmentsCsv(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const csv = await generateAppointmentsCsv({
      dateFrom: typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined,
      dateTo: typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined,
      doctorId: typeof req.query.doctorId === 'string' ? req.query.doctorId : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="oakhaven-appointments-report.csv"`
    );
    res.status(200).send(csv);
  } catch (error) {
    next(error);
  }
}
