export interface User {
  id: string;
  name?: string;
  email: string;
  role: string;
}


export interface SidebarUser {
  role: 'admin' | 'manager' | 'superAdmin' | 'viewer' | 'user';
  name?: string;
  email?: string;
}

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user?: SidebarUser;
  className?: string;
  onToggleCollapse?: (collapsed: boolean) => void;
  translations: Record<string, string>;
}