import { apiRequest } from "./api";
async function fetchHealthStatus() {
  const response = await apiRequest("/health", { method: "GET" });
  return response.data;
}
export {
  fetchHealthStatus
};
