import { useQuery } from '@tanstack/react-query';
import { fetchHealthStatus } from '../services/health.service';

export function useHealth() {
  return useQuery({
    queryKey: ['api-health'],
    queryFn: fetchHealthStatus,
    refetchInterval: 30000,
    retry: 1,
  });
}
