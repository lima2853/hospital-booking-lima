import { apiRequest } from "./api";
async function fetchMySchedule() {
  const response = await apiRequest("/schedules/me", { method: "GET" });
  return response.data;
}
async function fetchScheduleForDoctor(doctorId) {
  const response = await apiRequest(
    `/schedules/doctor/${doctorId}`,
    { method: "GET" }
  );
  return response.data.schedules;
}
async function updateDoctorSchedule(doctorId, schedules) {
  const response = await apiRequest(
    `/schedules/doctor/${doctorId}`,
    {
      method: "PUT",
      body: JSON.stringify({ schedules })
    }
  );
  return response.data.schedules;
}
export {
  fetchMySchedule,
  fetchScheduleForDoctor,
  updateDoctorSchedule
};
