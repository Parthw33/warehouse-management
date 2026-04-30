'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

interface GlobalLoaderProps {
  isLoading: boolean;
  message?: string;
  variant?: 'default' | 'minimal' | 'fullscreen';
}

export function GlobalLoader({ isLoading, message, variant = 'fullscreen' }: GlobalLoaderProps) {
  const [show, setShow] = useState(false);
  const [delayedMessage, setDelayedMessage] = useState('');

  useEffect(() => {
    if (isLoading) {
      setShow(true);
      // Show message after a slight delay to avoid flashing
      const timer = setTimeout(() => {
        setDelayedMessage(message || 'Loading...');
      }, 300);
      return () => clearTimeout(timer);
    } else {
      // Fade out animation
      const timer = setTimeout(() => {
        setShow(false);
        setDelayedMessage('');
      }, 200);
      return () => clearTimeout(timer);
    }
  }, [isLoading, message]);

  if (!show && !isLoading) return null;

  if (variant === 'minimal') {
    return (
      <div className="fixed top-4 right-4 z-[9999]">
        <div
          className={cn(
            'bg-white dark:bg-gray-800 rounded-lg shadow-lg px-4 py-3 flex items-center gap-3',
            'border border-gray-200 dark:border-gray-700',
            'transition-all duration-200',
            isLoading ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'
          )}
        >
          <div className="relative w-5 h-5">
            <div className="absolute inset-0 border-2 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-2 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
            {delayedMessage}
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'default') {
    return (
      <div
        className={cn(
          'fixed inset-0 z-[9998] flex items-center justify-center',
          'bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm',
          'transition-opacity duration-200',
          isLoading ? 'opacity-100' : 'opacity-0'
        )}
      >
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 flex flex-col items-center gap-4 max-w-sm mx-4">
          <div className="relative w-16 h-16">
            {/* Outer ring */}
            <div className="absolute inset-0 border-4 border-blue-100 dark:border-blue-900 rounded-full"></div>
            {/* Spinning ring */}
            <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
            {/* Inner dot */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
            </div>
          </div>
          {delayedMessage && (
            <div className="text-center">
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {delayedMessage}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                Please wait a moment...
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // Fullscreen variant (default)
  return (
    <div
      className={cn(
        'fixed inset-0 z-[9999] flex items-center justify-center',
        'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800',
        'transition-opacity duration-300',
        isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}
    >
      <div className="flex flex-col items-center gap-6 px-4">
        {/* Animated logo/icon area */}
        <div className="relative">
          {/* Outer glow rings */}
          <div className="absolute inset-0 -m-8">
            <div className="w-32 h-32 border-2 border-blue-200 dark:border-blue-800 rounded-full animate-ping opacity-20"></div>
          </div>
          <div className="absolute inset-0 -m-4">
            <div className="w-24 h-24 border-2 border-blue-300 dark:border-blue-700 rounded-full animate-ping opacity-30 animation-delay-150"></div>
          </div>

          {/* Main loader circle */}
          <div className="relative w-16 h-16">
            {/* Base circle */}
            <div className="absolute inset-0 bg-white dark:bg-gray-800 rounded-full shadow-lg"></div>

            {/* Rotating gradient border */}
            <svg className="absolute inset-0 w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle
                cx="32"
                cy="32"
                r="28"
                fill="none"
                stroke="url(#gradient)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="160"
                strokeDashoffset="0"
                className="animate-spin"
                style={{ transformOrigin: 'center' }}
              />
              <defs>
                <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#8B5CF6" />
                </linearGradient>
              </defs>
            </svg>

            {/* Center icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg animate-pulse shadow-lg"></div>
            </div>
          </div>
        </div>

        {/* Loading text */}
        <div className="text-center space-y-2">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 animate-pulse">
            {delayedMessage || 'Loading...'}
          </h3>
          <div className="flex items-center justify-center gap-1">
            <div
              className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '0ms' }}
            ></div>
            <div
              className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '150ms' }}
            ></div>
            <div
              className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
              style={{ animationDelay: '300ms' }}
            ></div>
          </div>
        </div>

        {/* Optional progress indicator */}
        <div className="w-64 h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full animate-progress"></div>
        </div>
      </div>
    </div>
  );
}

// Inline loader for smaller components
export function InlineLoader({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-3',
  };

  return (
    <div className={cn('inline-flex items-center justify-center', className)}>
      <div
        className={cn(
          'border-blue-200 border-t-blue-600 rounded-full animate-spin',
          sizeClasses[size]
        )}
      ></div>
    </div>
  );
}

// Page loader for route transitions
export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 border-4 border-blue-100 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Loading page...</p>
      </div>
    </div>
  );
}




