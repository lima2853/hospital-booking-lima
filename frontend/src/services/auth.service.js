import { apiRequest } from "./api";
async function fetchAuthConfig() {
  const response = await apiRequest("/auth/config", { method: "GET" });
  return response.data;
}
async function registerPatientAccount(payload) {
  const response = await apiRequest("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return response.data.user;
}
async function registerStaffAccount(payload) {
  const response = await apiRequest("/auth/register-staff", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return response.data.user;
}
async function loginAccount(payload) {
  const response = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return response.data.user;
}
async function logoutAccount() {
  await apiRequest("/auth/logout", {
    method: "POST"
  });
}
async function fetchCurrentUser() {
  const response = await apiRequest("/auth/me", {
    method: "GET"
  });
  return response.data.user;
}
async function requestPasswordResetEmail(email) {
  const response = await apiRequest(
    "/auth/forgot-password",
    {
      method: "POST",
      body: JSON.stringify({ email })
    }
  );
  return response.data;
}
async function resetAccountPassword(payload) {
  await apiRequest("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}
export {
  fetchAuthConfig,
  fetchCurrentUser,
  loginAccount,
  logoutAccount,
  registerPatientAccount,
  registerStaffAccount,
  requestPasswordResetEmail,
  resetAccountPassword
};
