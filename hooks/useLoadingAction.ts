import { useCallback } from 'react';
import { useLoading } from '@/contexts/LoadingContext';

/**
 * Hook to wrap async actions with loading states
 * 
 * @example
 * const executeWithLoading = useLoadingAction();
 * 
 * const handleSubmit = async () => {
 *   await executeWithLoading(
 *     async () => {
 *       // Your async operation
 *       await someApiCall();
 *     },
 *     'Saving data...'
 *   );
 * };
 */
export function useLoadingAction() {
  const { showLoader, hideLoader } = useLoading();

  const executeWithLoading = useCallback(
    async <T>(
      action: () => Promise<T>,
      message?: string
    ): Promise<T> => {
      showLoader(message);
      try {
        const result = await action();
        return result;
      } finally {
        hideLoader();
      }
    },
    [showLoader, hideLoader]
  );

  return executeWithLoading;
}




