import { useQuery } from "@tanstack/react-query";
import { fetchHealthStatus } from "../services/health.service";
function useHealth() {
  return useQuery({
    queryKey: ["api-health"],
    queryFn: fetchHealthStatus,
    refetchInterval: 3e4,
    retry: 1
  });
}
export {
  useHealth
};
