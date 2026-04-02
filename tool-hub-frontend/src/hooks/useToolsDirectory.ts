import { useQuery } from '@tanstack/react-query';
import { toolsDirectoryApi } from '@/services/toolsDirectoryApi';

export const useToolsDirectory = () => {
  return useQuery({
    queryKey: ['toolsDirectoryPublic'],
    queryFn: async () => {
      const res = await toolsDirectoryApi.getPublicDirectory();
      if (!res.success) throw new Error("Failed to fetch tools directory");
      return res.data; // Array of categories populated with their active tools
    },
    staleTime: 1000 * 60 * 60, // Cache on frontend for 1 hour
    gcTime: 1000 * 60 * 60 * 24, // Keep in memory for 24 hours
    refetchOnWindowFocus: false,
  });
};
