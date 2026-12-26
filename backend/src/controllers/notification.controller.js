import {
  listUserNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead
} from "../services/notification.service.js";
import { sendUpcomingAppointmentReminders } from "../services/reminder.service.js";
import { sendSuccess } from "../utils/ApiResponse.js";
async function getNotifications(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const unreadOnly = req.query.unreadOnly === "true";
    const result = await listUserNotifications(req.user.id, {
      page,
      limit,
      unreadOnly
    });
    sendSuccess(res, {
      statusCode: 200,
      message: "Notifications retrieved",
      data: {
        notifications: result.notifications,
        unreadCount: result.unreadCount
      },
      meta: result.meta
    });
  } catch (error) {
    next(error);
  }
}
async function readNotification(req, res, next) {
  try {
    const notification = await markNotificationAsRead(
      String(req.params.id),
      req.user.id
    );
    sendSuccess(res, {
      statusCode: 200,
      message: "Notification marked as read",
      data: { notification }
    });
  } catch (error) {
    next(error);
  }
}
async function readAllNotifications(req, res, next) {
  try {
    const result = await markAllNotificationsAsRead(req.user.id);
    sendSuccess(res, {
      statusCode: 200,
      message: "All notifications marked as read",
      data: result
    });
  } catch (error) {
    next(error);
  }
}
async function triggerUpcomingReminders(_req, res, next) {
  try {
    const result = await sendUpcomingAppointmentReminders();
    sendSuccess(res, {
      statusCode: 200,
      message: "Upcoming appointment reminders processed",
      data: result
    });
  } catch (error) {
    next(error);
  }
}
export {
  getNotifications,
  readAllNotifications,
  readNotification,
  triggerUpcomingReminders
};
