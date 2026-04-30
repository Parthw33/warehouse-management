'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { NavItem } from '@/types/navItems';
import { cn } from '@/lib/utils'; // adjust if your utility is elsewhere
import { Button } from '@/components/ui/button'; // adjust to your button path

interface NavItemComponentProps {
  item: NavItem;
  pathname: string;
  onClose: () => void;
  level?: number;
  isCollapsed?: boolean;
}

export function NavItemComponent({
  item,
  pathname,
  onClose,
  level = 0,
  isCollapsed = false,
}: NavItemComponentProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const isActive = pathname === item.href;
  const isChildActive = item.children?.some((child) => pathname === child.href);

  // Auto-expand if child is active
  useEffect(() => {
    if (isChildActive && hasChildren) {
      setIsExpanded(true);
    }
  }, [isChildActive, hasChildren]);

  const handleClick = (e: React.MouseEvent) => {
    if (hasChildren) {
      e.preventDefault();
      setIsExpanded(!isExpanded);
    } else {
      onClose();
    }
  };

  return (
    <div className="w-full">
      <Link href={item.href} onClick={handleClick} className="block">
        <Button
          variant={isActive || isChildActive ? 'secondary' : 'ghost'}
          className={cn(
            'w-full justify-start transition-all duration-200 hover:bg-gray-100',
            level === 0 ? 'h-10' : 'h-9 text-sm',
            level > 0 && 'ml-4 w-[calc(100%-1rem)]',
            isCollapsed && level === 0 && 'justify-center px-2'
          )}
          size={level === 0 ? 'default' : 'sm'}
        >
          <item.icon
            className={cn(
              'h-4 w-4 flex-shrink-0',
              !isCollapsed && level === 0 && 'mr-3',
              !isCollapsed && level > 0 && 'mr-2'
            )}
          />
          {!isCollapsed && (
            <>
              <span className="flex-1 text-left truncate">{item.label}</span>
              {hasChildren && (
                <div className="ml-auto">
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </div>
              )}
            </>
          )}
        </Button>
      </Link>

      {hasChildren && isExpanded && !isCollapsed && (
        <div className="mt-1 space-y-1">
          {item.children!.map((child) => (
            <NavItemComponent
              key={child.href}
              item={child}
              pathname={pathname}
              onClose={onClose}
              level={level + 1}
              isCollapsed={isCollapsed}
            />
          ))}
        </div>
      )}
    </div>
  );
}
