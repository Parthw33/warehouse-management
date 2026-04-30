import { createNavigationConfig } from "@/components/layout/navItems";
import { NavItem, SearchItem } from "@/types/navItems";

export const useNavigationConfig = (translations: any, userRole: string = 'user') =>
  createNavigationConfig(translations, userRole);

export const getNavItems = (translations: any, userRole: string = 'user'): NavItem[] =>
  createNavigationConfig(translations, userRole).navItems;

export const getSearchItems = (translations: any, userRole: string = 'user'): SearchItem[] =>
  createNavigationConfig(translations, userRole).searchItems;

export const getSystemNavItems = (translations: any, userRole: string = 'user'): NavItem[] =>
  createNavigationConfig(translations, userRole).systemNavItems;
