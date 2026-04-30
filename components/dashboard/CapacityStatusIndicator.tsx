'use client';

import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

interface CapacityStatusIndicatorProps {
  percentFilled: number;
  filled: number;
  total: number;
  showProgress?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function CapacityStatusIndicator({ 
  percentFilled, 
  filled, 
  total, 
  showProgress = true,
  size = 'md' 
}: CapacityStatusIndicatorProps) {
  const getStatusColor = (percent: number) => {
    if (percent >= 100) return 'destructive';
    if (percent >= 90) return 'secondary';
    if (percent >= 70) return 'default';
    return 'default';
  };

  const getStatusIcon = (percent: number) => {
    if (percent >= 100) return <XCircle className="h-4 w-4 text-red-600" />;
    if (percent >= 90) return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
    return <CheckCircle className="h-4 w-4 text-green-600" />;
  };

  const getSizeClasses = (size: string) => {
    switch (size) {
      case 'sm':
        return 'text-xs';
      case 'lg':
        return 'text-lg';
      default:
        return 'text-sm';
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {getStatusIcon(percentFilled)}
          <span className={getSizeClasses(size)}>
            {filled} / {total}
          </span>
        </div>
        <Badge variant={getStatusColor(percentFilled)}>
          {percentFilled}%
        </Badge>
      </div>
      {showProgress && (
        <Progress 
          value={percentFilled} 
          className="h-2" 
        />
      )}
    </div>
  );
} 