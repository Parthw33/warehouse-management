'use client';

import { Warehouse, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyWarehouseStateProps {
  onCreateWarehouse: () => void;
}

export const EmptyWarehouseState: React.FC<EmptyWarehouseStateProps> = ({ onCreateWarehouse }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[600px] p-8">
      <div className="text-center space-y-6 max-w-md">
        {/* Icon */}
        <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center">
          <Warehouse className="w-12 h-12 text-muted-foreground" />
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold text-foreground">No Warehouses Yet</h2>
          <p className="text-muted-foreground leading-relaxed">
            Get started by creating your first warehouse. You can manage inventory, track orders,
            and organize your storage space efficiently.
          </p>
        </div>

        {/* Features List */}
        <div className="space-y-3 text-left">
          <FeatureItem text="Organize inventory across multiple chambers" />
          <FeatureItem text="Assign managers and track capacity" />
          <FeatureItem text="Monitor warehouse performance" />
        </div>

        {/* Action Button */}
        <div className="pt-4">
          <Button onClick={onCreateWarehouse} size="lg" className="w-full">
            <Plus className="mr-2 h-5 w-5" />
            Create Your First Warehouse
          </Button>
        </div>

        {/* Help Text */}
        <p className="text-xs text-muted-foreground">
          Need help? Press{' '}
          <kbd className="px-1.5 py-0.5 text-xs font-mono bg-muted rounded">Ctrl + N</kbd> to
          quickly create a warehouse
        </p>
      </div>
    </div>
  );
};

// Subcomponent for features
const FeatureItem = ({ text }: { text: string }) => (
  <div className="flex items-center gap-3 text-sm">
    <div className="w-2 h-2 bg-primary rounded-full"></div>
    <span className="text-muted-foreground">{text}</span>
  </div>
);
