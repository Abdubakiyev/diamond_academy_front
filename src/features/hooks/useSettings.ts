import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { getParentAccess, setParentAccess } from '../api/settings';

const KEY = ['settings', 'parent-access'];

export const useParentAccess = () =>
  useQuery({ queryKey: KEY, queryFn: getParentAccess });

export const useSetParentAccess = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: setParentAccess,
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: KEY });
      qc.invalidateQueries({ queryKey: ['parent-requests'] });
      toast.success(
        res.parentApprovalRequired
          ? 'Endi ota-onalar admin ruxsati bilan ulanadi'
          : res.autoApproved > 0
            ? `Ruxsat o'chirildi, ${res.autoApproved} ta so'rov tasdiqlandi`
            : "Ruxsat o'chirildi",
      );
    },
    onError: () => toast.error("Sozlamani o'zgartirib bo'lmadi"),
  });
};
