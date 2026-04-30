'use client';

import { Button } from '@/components/ui/button';

interface LoadingButtonProps {
  isLoading: boolean;
  loadingText: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  onClick?: () => void;
}

export function LoadingButton({
  isLoading,
  loadingText,
  children,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
}: LoadingButtonProps) {
  return (
    <Button type={type} onClick={onClick} className={className} disabled={isLoading || disabled}>
      {isLoading ? (
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
          <span>{loadingText}</span>
        </div>
      ) : (
        children
      )}
    </Button>
  );
}
