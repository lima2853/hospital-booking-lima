import { apiRequest } from "./api";
async function fetchNotifications(options) {
  const params = new URLSearchParams();
  if (options?.page) params.set("page", String(options.page));
  if (options?.limit) params.set("limit", String(options.limit));
  if (options?.unreadOnly) params.set("unreadOnly", "true");
  const qs = params.toString();
  const response = await apiRequest(`/notifications${qs ? `?${qs}` : ""}`, { method: "GET" });
  return {
    notifications: response.data.notifications,
    unreadCount: response.data.unreadCount,
    meta: response.meta
  };
}
async function markNotificationRead(id) {
  const response = await apiRequest(
    `/notifications/${id}/read`,
    { method: "PATCH" }
  );
  return response.data.notification;
}
async function markAllNotificationsRead() {
  const response = await apiRequest("/notifications/read-all", {
    method: "PATCH"
  });
  return response.data;
}
export {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead
};
