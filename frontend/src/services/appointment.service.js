import { apiRequest } from "./api";
async function createAppointment(payload) {
  const response = await apiRequest("/appointments", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return response.data.appointment;
}
async function fetchAppointments(filters) {
  const params = new URLSearchParams();
  if (filters?.status && filters.status !== "all") params.set("status", filters.status);
  if (filters?.doctorId && filters.doctorId !== "all") params.set("doctorId", filters.doctorId);
  if (filters?.dateFrom) params.set("dateFrom", filters.dateFrom);
  if (filters?.dateTo) params.set("dateTo", filters.dateTo);
  if (filters?.search?.trim()) params.set("search", filters.search.trim());
  if (filters?.page) params.set("page", String(filters.page));
  if (filters?.limit) params.set("limit", String(filters.limit));
  const qs = params.toString();
  const response = await apiRequest(
    `/appointments${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return {
    appointments: response.data.appointments,
    meta: response.meta
  };
}
async function fetchAppointmentById(id) {
  const response = await apiRequest(`/appointments/${id}`, {
    method: "GET"
  });
  return response.data.appointment;
}
async function verifyBookingReference(bookingReference) {
  const response = await apiRequest(
    `/appointments/verify/${encodeURIComponent(bookingReference.trim().toUpperCase())}`,
    { method: "GET" }
  );
  return response.data.appointment;
}
async function approveAppointment(id, note) {
  const response = await apiRequest(`/appointments/${id}/approve`, {
    method: "PATCH",
    body: JSON.stringify(note ? { note } : {})
  });
  return response.data.appointment;
}
async function rejectAppointment(id, rejectionReason) {
  const response = await apiRequest(`/appointments/${id}/reject`, {
    method: "PATCH",
    body: JSON.stringify(rejectionReason ? { rejectionReason } : {})
  });
  return response.data.appointment;
}
async function cancelAppointment(id, reason) {
  const response = await apiRequest(`/appointments/${id}/cancel`, {
    method: "PATCH",
    body: JSON.stringify(reason ? { reason } : {})
  });
  return response.data.appointment;
}
async function completeAppointment(id) {
  const response = await apiRequest(`/appointments/${id}/complete`, {
    method: "PATCH"
  });
  return response.data.appointment;
}
async function noShowAppointment(id) {
  const response = await apiRequest(`/appointments/${id}/no-show`, {
    method: "PATCH"
  });
  return response.data.appointment;
}
export {
  approveAppointment,
  cancelAppointment,
  completeAppointment,
  createAppointment,
  fetchAppointmentById,
  fetchAppointments,
  noShowAppointment,
  rejectAppointment,
  verifyBookingReference
};
