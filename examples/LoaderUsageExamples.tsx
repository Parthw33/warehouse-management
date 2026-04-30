/**
 * Global Loader Usage Examples
 *
 * This file demonstrates different ways to use the unified global loader
 * in your components. Copy these patterns as needed.
 */

'use client';

import { useLoading } from '@/contexts/LoadingContext';
import { useLoadingAction } from '@/hooks/useLoadingAction';
import { InlineLoader, PageLoader } from '@/components/ui/global-loader';
import { Button } from '@/components/ui/button';

// ============================================================================
// Example 1: Basic Loading State
// ============================================================================
export function BasicLoadingExample() {
  const { showLoader, hideLoader } = useLoading();

  const handleAction = async () => {
    showLoader('Processing your request...');

    try {
      // Your async operation
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Success
      alert('Action completed!');
    } catch (error) {
      // Handle error
      console.error(error);
    } finally {
      hideLoader();
    }
  };

  return <Button onClick={handleAction}>Basic Loading Example</Button>;
}

// ============================================================================
// Example 2: Using the useLoadingAction Hook (Recommended)
// ============================================================================
export function HookLoadingExample() {
  const executeWithLoading = useLoadingAction();

  const handleAction = async () => {
    await executeWithLoading(
      async () => {
        // Your async operation
        await new Promise((resolve) => setTimeout(resolve, 2000));
        alert('Action completed!');
      },
      'Saving data...' // Optional custom message
    );
  };

  return <Button onClick={handleAction}>Hook Loading Example</Button>;
}

// ============================================================================
// Example 3: Form Submission with Loading
// ============================================================================
export function FormLoadingExample() {
  const executeWithLoading = useLoadingAction();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    await executeWithLoading(async () => {
      const formData = new FormData(e.target as HTMLFormElement);
      // Submit form data
      await fetch('/api/your-endpoint', {
        method: 'POST',
        body: formData,
      });
    }, 'Submitting form...');
  };

  return (
    <form onSubmit={handleSubmit}>
      <input type="text" name="name" placeholder="Name" />
      <Button type="submit">Submit with Loading</Button>
    </form>
  );
}

// ============================================================================
// Example 4: Multiple Loading States
// ============================================================================
export function MultipleLoadingExample() {
  const { showLoader, hideLoader } = useLoading();

  const handleFirstAction = async () => {
    showLoader('Loading data...');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    hideLoader();
  };

  const handleSecondAction = async () => {
    showLoader('Processing...');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    hideLoader();
  };

  const handleThirdAction = async () => {
    showLoader('Finalizing...');
    await new Promise((resolve) => setTimeout(resolve, 1000));
    hideLoader();
  };

  const handleAll = async () => {
    await handleFirstAction();
    await handleSecondAction();
    await handleThirdAction();
  };

  return <Button onClick={handleAll}>Sequential Loading Example</Button>;
}

// ============================================================================
// Example 5: Inline Loader (for smaller components)
// ============================================================================
export function InlineLoaderExample() {
  return (
    <div className="flex items-center gap-2">
      <span>Loading</span>
      <InlineLoader size="sm" />
    </div>
  );
}

// ============================================================================
// Example 6: Page Loader (for loading pages)
// ============================================================================
export function PageLoaderExample() {
  return <PageLoader />;
}

// ============================================================================
// Example 7: Conditional Loading
// ============================================================================
export function ConditionalLoadingExample() {
  const { setLoading } = useLoading();

  const handleConditionalAction = async () => {
    const shouldShowLoader = true; // Your condition

    if (shouldShowLoader) {
      setLoading(true, 'Loading...');
    }

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } finally {
      if (shouldShowLoader) {
        setLoading(false);
      }
    }
  };

  return <Button onClick={handleConditionalAction}>Conditional Loading</Button>;
}

// ============================================================================
// Example 8: Error Handling with Loading
// ============================================================================
export function ErrorHandlingExample() {
  const executeWithLoading = useLoadingAction();

  const handleAction = async () => {
    try {
      await executeWithLoading(async () => {
        // Simulate an error
        throw new Error('Something went wrong');
      }, 'Processing...');
    } catch (error) {
      // Error handling
      alert(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  return <Button onClick={handleAction}>Error Handling Example</Button>;
}

// ============================================================================
// Example 9: Data Fetching with Loading
// ============================================================================
export function DataFetchingExample() {
  const executeWithLoading = useLoadingAction();

  const fetchData = async () => {
    const data = await executeWithLoading(async () => {
      const response = await fetch('/api/data');
      return response.json();
    }, 'Fetching data...');

    console.log('Data:', data);
  };

  return <Button onClick={fetchData}>Fetch Data with Loading</Button>;
}

// ============================================================================
// Example 10: Custom Loader Duration
// ============================================================================
export function CustomDurationExample() {
  const { showLoader, hideLoader } = useLoading();

  const handleAction = async () => {
    showLoader('Quick action...');

    // Short duration
    await new Promise((resolve) => setTimeout(resolve, 500));

    hideLoader();

    // Wait a bit
    await new Promise((resolve) => setTimeout(resolve, 500));

    showLoader('Longer action...');

    // Longer duration
    await new Promise((resolve) => setTimeout(resolve, 3000));

    hideLoader();
  };

  return <Button onClick={handleAction}>Custom Duration Example</Button>;
}

/**
 * HOW TO USE IN YOUR COMPONENTS:
 *
 * 1. Import the hook:
 *    import { useLoading } from '@/contexts/LoadingContext';
 *    OR
 *    import { useLoadingAction } from '@/hooks/useLoadingAction';
 *
 * 2. Use in your component:
 *    const { showLoader, hideLoader } = useLoading();
 *    OR
 *    const executeWithLoading = useLoadingAction();
 *
 * 3. Wrap your async operations:
 *    showLoader('Custom message...');
 *    await yourAsyncFunction();
 *    hideLoader();
 *    OR
 *    await executeWithLoading(yourAsyncFunction, 'Custom message...');
 *
 * BEST PRACTICES:
 * - Always call hideLoader() in a finally block to ensure it's hidden
 * - Use descriptive messages that tell users what's happening
 * - Keep loading messages concise (under 30 characters)
 * - For quick operations (<500ms), consider not showing the loader
 * - Use InlineLoader for small components, PageLoader for full pages
 * - The route progress bar shows automatically on navigation
 */



