import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { DashboardResponse } from '@/types/dashboard.types';

export const useDashboard = () => {
  return useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => {
      const { data } = await api.get<DashboardResponse>('/users/me/progress');
      return data.data;
    },
  });
};
