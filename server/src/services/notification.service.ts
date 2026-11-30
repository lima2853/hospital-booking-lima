import type { Types } from 'mongoose';
import {
  Notification,
  type INotification,
  type NotificationType,
} from '../models/Notification.model.ts';
import { User } from '../models/User.model.ts';
import { ApiError } from '../utils/ApiError.ts';
import { dispatchNotificationEmail } from './email.service.ts';

export async function createNotification(input: {
  recipientId: string | Types.ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  relatedAppointmentId?: string | Types.ObjectId | null;
  sendEmail?: boolean;
}): Promise<INotification> {
  const notification = await Notification.create({
    recipient: input.recipientId,
    type: input.type,
    title: input.title,
    message: input.message,
    relatedAppointment: input.relatedAppointmentId ?? null,
    isRead: false,
  });

  if (input.sendEmail !== false) {
    const recipient = await User.findById(input.recipientId).select('email name');
    if (recipient?.email) {
      void dispatchNotificationEmail({
        to: recipient.email,
        subject: `[Oakhaven Medical] ${input.title}`,
        text: `Hello ${recipient.name},\n\n${input.message}\n\nOakhaven Medical Centre`,
      });
    }
  }

  return notification;
}

export async function listUserNotifications(
  userId: string,
  options: { page?: number; limit?: number; unreadOnly?: boolean }
) {
  const page = Math.max(1, options.page || 1);
  const limit = Math.min(50, Math.max(1, options.limit || 20));
  const filter: Record<string, unknown> = { recipient: userId };

  if (options.unreadOnly) {
    filter.isRead = false;
  }

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate({
        path: 'relatedAppointment',
        select: 'bookingReference appointmentDate startTime status',
      })
      .lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ recipient: userId, isRead: false }),
  ]);

  return {
    notifications: items,
    unreadCount,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function markNotificationAsRead(notificationId: string, userId: string) {
  const notification = await Notification.findOneAndUpdate(
    { _id: notificationId, recipient: userId },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  return notification;
}

export async function markAllNotificationsAsRead(userId: string) {
  const result = await Notification.updateMany(
    { recipient: userId, isRead: false },
    { isRead: true }
  );
  return { updatedCount: result.modifiedCount };
}
