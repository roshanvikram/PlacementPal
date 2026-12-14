import { Toaster } from 'sonner';
import { useTheme } from '../../hooks/useTheme.js';

export function ThemedToaster() {
  const { theme } = useTheme();
  return (
    <Toaster
      theme={theme}
      position="bottom-right"
      richColors
      closeButton
      offset={{ bottom: 96, right: 16 }}
      toastOptions={{ className: '!rounded-xl !backdrop-blur-xl' }}
    />
  );
}
