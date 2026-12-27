import { apiRequest } from "./api";
async function updateMyProfile(payload) {
  const response = await apiRequest("/users/profile", {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
  return response.data.user;
}
async function fetchManagerPatients(filters) {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set("search", filters.search.trim());
  if (filters?.page) params.set("page", String(filters.page));
  if (filters?.limit) params.set("limit", String(filters.limit));
  const qs = params.toString();
  const response = await apiRequest(
    `/users/patients${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return {
    patients: response.data.patients,
    meta: response.meta
  };
}
async function fetchManagerDoctors(filters) {
  const params = new URLSearchParams();
  if (filters?.search?.trim()) params.set("search", filters.search.trim());
  if (filters?.specialty && filters.specialty !== "all") params.set("specialty", filters.specialty);
  const qs = params.toString();
  const response = await apiRequest(
    `/users/doctors${qs ? `?${qs}` : ""}`,
    { method: "GET" }
  );
  return response.data.doctors;
}
async function createDoctorByManager(payload) {
  const response = await apiRequest("/users/doctors", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return response.data.doctor;
}
async function updateDoctorByManager(doctorId, payload) {
  const response = await apiRequest(`/users/doctors/${doctorId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
  return response.data.doctor;
}
export {
  createDoctorByManager,
  fetchManagerDoctors,
  fetchManagerPatients,
  updateDoctorByManager,
  updateMyProfile
};
