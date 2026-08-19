
import { toast } from "@/hooks/use-toast";
import { useNotifications } from "@/App";

interface ToastOptions {
  title: string;
  description?: string;
}

export const useCustomToast = () => {
  const { notificationsEnabled } = useNotifications();

  const showToast = (options: ToastOptions) => {
    if (notificationsEnabled) {
      toast(options);
    }
  };

  return { showToast };
};
