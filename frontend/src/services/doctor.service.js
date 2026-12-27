import { apiRequest } from "./api";
async function fetchDoctors(filters) {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set("search", filters.search.trim());
  if (filters?.specialty && filters.specialty !== "all") params.set("specialty", filters.specialty);
  if (filters?.availabilityStatus && filters.availabilityStatus !== "all") {
    params.set("availabilityStatus", filters.availabilityStatus);
  }
  const qs = params.toString();
  const response = await apiRequest(
    `/doctors${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return response.data.doctors;
}
async function fetchSpecialties() {
  const response = await apiRequest("/doctors/specialties", {
    method: "GET"
  });
  return response.data.specialties;
}
async function fetchDoctorById(doctorId) {
  const response = await apiRequest(`/doctors/${doctorId}`, {
    method: "GET"
  });
  return response.data.doctor;
}
async function fetchAvailableSlots(doctorId, date) {
  const params = new URLSearchParams({ date });
  const response = await apiRequest(
    `/doctors/${doctorId}/available-slots?${params.toString()}`,
    { method: "GET" }
  );
  return response.data;
}
export {
  fetchAvailableSlots,
  fetchDoctorById,
  fetchDoctors,
  fetchSpecialties
};
