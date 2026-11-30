import type { NextFunction, Request, Response } from 'express';
import {
  listUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../services/notification.service.ts';
import { sendSuccess } from '../utils/ApiResponse.ts';

export async function getNotifications(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const unreadOnly = req.query.unreadOnly === 'true';

    const result = await listUserNotifications(req.user!.id, {
      page,
      limit,
      unreadOnly,
    });

    sendSuccess(res, {
      statusCode: 200,
      message: 'Notifications retrieved',
      data: {
        notifications: result.notifications,
        unreadCount: result.unreadCount,
      },
      meta: result.meta,
    });
  } catch (error) {
    next(error);
  }
}

export async function readNotification(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const notification = await markNotificationAsRead(
      String(req.params.id),
      req.user!.id
    );
    sendSuccess(res, {
      statusCode: 200,
      message: 'Notification marked as read',
      data: { notification },
    });
  } catch (error) {
    next(error);
  }
}

export async function readAllNotifications(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await markAllNotificationsAsRead(req.user!.id);
    sendSuccess(res, {
      statusCode: 200,
      message: 'All notifications marked as read',
      data: result,
    });
  } catch (error) {
    next(error);
  }
}
