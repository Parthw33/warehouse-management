export interface NavItem {
  href: string;
  icon: any;
  label: string;
  children?: NavItem[];
}

export interface SearchItem {
  id: string;
  label: string;
  href: string;
  icon: any;
  category: string;
  keywords: string[];
}

export interface NavigationConfig {
  navItems: NavItem[];
    systemNavItems: NavItem[];
  searchItems: SearchItem[];
}
