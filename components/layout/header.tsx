'use client';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// Try importing these - if they fail, we know the issue
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

import {
  Menu,
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  Globe,
  Home,
  Package,
  ShoppingCart,
  Truck,
  BarChart3,
  MapPin,
  Users,
  Plus,
  ArrowDownToLine,
  ArrowUpFromLine,
  Archive,
  ClipboardList,
  X,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { signOut, useSession } from 'next-auth/react';
import LanguageSwitcher from '../../app/components/LanguageSwitcher';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { updateUserLanguage } from '@/app/actions/userActions';
import { getSearchItems } from '@/hooks/navHooks';
import { performLogoutCleanup } from '@/lib/storageUtils';

interface HeaderProps {
  onMenuClick: () => void;
  translations: Record<string, string>;
  searchBar: boolean;
  warehouseName?: boolean;
  userRole?: 'admin' | 'manager' | 'user' | 'superAdmin';
}

interface SearchItem {
  id: string;
  label: string;
  href: string;
  icon: any;
  category: string;
  keywords: string[];
}

export function Header({
  onMenuClick,
  translations,
  searchBar,
  warehouseName = true,
  userRole = 'user',
}: HeaderProps) {
  const sessionHook = useSession();
  const session = sessionHook.data;
  const [activeWarehouse, setActiveWarehouse] = useState<string>('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isLoadingWarehouse, setIsLoadingWarehouse] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const router = useRouter();

  // Debug: Add console logs
  useEffect(() => {
    console.log('Header component mounted');
    console.log('searchBar prop:', searchBar);
    console.log('searchOpen state:', searchOpen);
  }, []);

  const searchItems = getSearchItems(translations, userRole);

  const filteredItems = searchItems.filter(
    (item) =>
      item.label.toLowerCase().includes(searchValue.toLowerCase()) ||
      item.keywords.some((keyword) => keyword.toLowerCase().includes(searchValue.toLowerCase()))
  );

  const groupedItems = filteredItems.reduce(
    (acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, SearchItem[]>
  );

  const handleSearchSelect = (href: string) => {
    console.log('Search item selected:', href);
    router.push(href);
    setSearchOpen(false);
    setMobileSearchOpen(false);
    setSearchValue('');
  };

  // Test function for debugging
  const handleSearchClick = () => {
    console.log('Search button clicked');
    console.log('Current searchOpen state:', searchOpen);
    setSearchOpen(!searchOpen);
  };

  const handleMobileSearchClick = () => {
    console.log('Mobile search button clicked');
    setMobileSearchOpen(!mobileSearchOpen);
  };

  // Your existing warehouse logic (simplified for debugging)
  const fetchActiveWarehouse = async () => {
    try {
      setIsLoadingWarehouse(true);
      const result = await getActiveWarehouse();
      if (result.success && result.warehouse) {
        setActiveWarehouse(result.warehouse.name);
      } else {
        setActiveWarehouse('');
      }
    } catch (error) {
      setActiveWarehouse('');
    } finally {
      setIsLoadingWarehouse(false);
    }
  };

  useEffect(() => {
    if (warehouseName) {
      fetchActiveWarehouse();
    }
  }, [warehouseName]);

  const getUserInitials = () => {
    const name = session?.user?.name || '';
    if (!name) return 'U';
    const nameParts = name.split(' ');
    if (nameParts.length === 1) return nameParts[0].charAt(0).toUpperCase();
    return (nameParts[0].charAt(0) + nameParts[nameParts.length - 1].charAt(0)).toUpperCase();
  };

  const handleLanguageChange = async (lang: string) => {
    try {
      await updateUserLanguage(lang);
      if (sessionHook.update) {
        await sessionHook.update({ preferredLanguage: lang });
      }
      window.location.reload();
    } catch (error) {
      console.error('Error updating language:', error);
    }
  };

  const handleLogout = async () => {
    try {
      // Clear all localStorage and sessionStorage before signing out
      performLogoutCleanup();
      
      // Then sign out
      await signOut({ callbackUrl: '/' });
    } catch (error) {
      console.error('Error during logout:', error);
      // Still attempt to sign out even if cleanup fails
      await signOut({ callbackUrl: '/' });
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role?.toLowerCase()) {
      case 'admin':
        return 'destructive';
      case 'manager':
        return 'default';
      case 'superadmin':
        return 'destructive';
      case 'viewer':
        return 'secondary';
      case 'user':
        return 'outline';
      default:
        return 'secondary';
    }
  };

  // Render search dropdown component
  const renderSearchDropdown = (isMobile: boolean = false) => (
    <div
      className={cn(
        'absolute top-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-50 max-h-96 overflow-y-auto',
        isMobile ? 'left-0 right-4 mx-4' : 'left-13 w-64 lg:w-80'
      )}
    >
      <div className="p-2">
        <Input
          placeholder="Type to search..."
          value={searchValue}
          onChange={(e) => {
            console.log('Search value changed:', e.target.value);
            setSearchValue(e.target.value);
          }}
          className="w-full"
          autoFocus={isMobile}
        />
      </div>
      <div className="max-h-64 overflow-y-auto">
        {filteredItems.length === 0 ? (
          <div className="p-4 text-center text-sm text-gray-500">No results found</div>
        ) : (
          Object.entries(groupedItems).map(([category, items]) => (
            <div key={category} className="p-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                {category}
              </h3>
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleSearchSelect(item.href)}
                  className="w-full flex items-center p-2 text-sm hover:bg-gray-100 rounded-md text-left"
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 max-w-screen-2xl items-center justify-between px-4 sm:px-6">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="h-9 w-9 lg:hidden" onClick={onMenuClick}>
              <Menu className="h-4 w-4" />
              <span className="sr-only">Toggle menu</span>
            </Button>

            {/* Desktop Search */}
            {searchBar && (
              <div className="hidden md:block relative">
                <Button
                  variant="outline"
                  onClick={handleSearchClick}
                  className="w-64 lg:w-80 justify-start text-sm text-muted-foreground"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {translations?.headerSearchPlaceholder ?? 'Search navigation...'}
                </Button>

                {searchOpen && renderSearchDropdown(false)}
              </div>
            )}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Mobile Search Button */}
            {searchBar && (
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 md:hidden"
                onClick={handleMobileSearchClick}
              >
                <Search className="h-4 w-4" />
                <span className="sr-only">Search</span>
              </Button>
            )}

            {warehouseName && (
              <>
                {isLoadingWarehouse ? (
                  <Skeleton className="h-6 w-32 rounded-full" />
                ) : (
                  activeWarehouse && (
                    <span
                      className="px-3 py-1 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold break-words whitespace-normal max-w-[400px] sm:max-w-[450px] md:max-w-[500px] lg:max-w-[550px]"
                      title={activeWarehouse}
                    >
                      {activeWarehouse}
                    </span>
                  )
                )}
              </>
            )}

            {/* Notifications */}
            <Button variant="ghost" size="icon" className="relative h-9 w-9">
              <Bell className="h-4 w-4" />
              <Badge
                variant="destructive"
                className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center p-0 text-xs"
              >
                3
              </Badge>
              <span className="sr-only">Notifications</span>
            </Button>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={session?.user?.image ?? undefined} alt="User avatar" />
                    <AvatarFallback className="text-sm">{getUserInitials()}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="w-56" align="end" sideOffset={6} collisionPadding={8}>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {session?.user?.name ?? 'User'}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {session?.user?.email ?? 'No email'}
                    </p>
                    <Badge
                      variant={getRoleBadgeVariant(session?.user?.role ?? 'user')}
                      className="mt-1 w-fit text-xs"
                    >
                      {session?.user?.role ?? 'User'}
                    </Badge>
                  </div>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => router.push('/dashboard/settings')}
                >
                  <User className="mr-2 h-4 w-4" />
                  <span>{translations?.headerProfile ?? 'Profile'}</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  className="cursor-pointer"
                  onClick={() => router.push('/dashboard/settings')}
                >
                  <Settings className="mr-2 h-4 w-4" />
                  <span>{translations?.headerSettings ?? 'Settings'}</span>
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                {/* Language Selector */}
                <div className="p-2">
                  <div className="mb-2 flex items-center gap-2 text-sm font-medium">
                    <Globe className="h-4 w-4" />
                    <span>{translations?.headerPreferredLanguageLabel ?? 'Language'}</span>
                  </div>
                  <div className="ml-6">
                    <LanguageSwitcher
                      currentLanguage={session?.user?.preferredLanguage || 'en'}
                      onLanguageChange={handleLanguageChange}
                    />
                  </div>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className="cursor-pointer text-red-600 focus:text-red-600"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>{translations?.headerLogout ?? 'Log out'}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Mobile Search Overlay */}
      {mobileSearchOpen && searchBar && (
        <div
          className="fixed inset-0 z-50 bg-black/50 md:hidden"
          onClick={() => setMobileSearchOpen(false)}
        >
          <div
            className="bg-white m-4 mt-16 rounded-lg shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h2 className="text-lg font-semibold">Search Navigation</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileSearchOpen(false)}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="p-4">
              <Input
                placeholder="Type to search..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full mb-4"
                autoFocus
              />
              <div className="max-h-64 overflow-y-auto">
                {filteredItems.length === 0 ? (
                  <div className="p-4 text-center text-sm text-gray-500">No results found</div>
                ) : (
                  Object.entries(groupedItems).map(([category, items]) => (
                    <div key={category} className="mb-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                        {category}
                      </h3>
                      {items.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => handleSearchSelect(item.href)}
                          className="w-full flex items-center p-3 text-sm hover:bg-gray-100 rounded-md text-left mb-1"
                        >
                          <item.icon className="mr-3 h-4 w-4" />
                          <span>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
