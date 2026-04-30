import { useEffect, useState, useRef } from 'react';
import { getActiveWarehouse } from '@/app/actions/warehouseActions';
import { usePathname } from 'next/navigation';

export function usePageTitle() {
  const pathname = usePathname();
  const currentWarehouseRef = useRef<string | null>(null);
  const [titleSet, setTitleSet] = useState(false);
  const currentTitleRef = useRef<string>('');
  
  // Immediate title setting on mount to prevent static metadata override
  useEffect(() => {
    // Try to get warehouse from localStorage first
    const storedWarehouse = localStorage.getItem('activeWarehouse');
    let warehouseName = 'WarehousePro';
    
    if (storedWarehouse) {
      try {
        const warehouse = JSON.parse(storedWarehouse);
        if (warehouse && warehouse.name) {
          warehouseName = warehouse.name;
          currentWarehouseRef.current = warehouse.name;
        }
      } catch (e) {
        // Ignore parsing errors
      }
    }
    
    // Set a temporary title immediately to prevent static metadata from showing
    const tempTitle = 'Loading...';
    document.title = tempTitle;
    currentTitleRef.current = tempTitle;
    
    // Set up a more aggressive title update strategy
    const updateTitleImmediately = () => {
      const warehouseName = currentWarehouseRef.current || 'WarehousePro';
      let pageTitle = 'Dashboard';
      
      if (pathname?.startsWith('/dashboard')) {
        if (pathname === '/dashboard') {
          pageTitle = 'Dashboard';
        } else if (pathname.startsWith('/dashboard/inventory')) {
          pageTitle = 'Inventory Management';
        } else if (pathname.startsWith('/dashboard/warehouses')) {
          pageTitle = 'Warehouse Management';
        } else if (pathname.startsWith('/dashboard/orders')) {
          pageTitle = 'Order Management';
        } else if (pathname.startsWith('/dashboard/suppliers')) {
          pageTitle = 'Supplier Management';
        } else if (pathname.startsWith('/dashboard/reports')) {
          pageTitle = 'Reports & Analytics';
        } else if (pathname.startsWith('/dashboard/settings')) {
          pageTitle = 'Settings';
        } else {
          pageTitle = 'Inventory Management';
        }
      } else if (pathname?.startsWith('/auth')) {
        pageTitle = 'Authentication';
      } else if (pathname?.startsWith('/admin')) {
        pageTitle = 'Admin Panel';
      } else if (pathname?.startsWith('/inward')) {
        pageTitle = 'Inward Entry';
      }
      
      const newTitle = `${warehouseName} - ${pageTitle}`;
      document.title = newTitle;
      currentTitleRef.current = newTitle;
    };
    
    // Update title immediately with fallback
    updateTitleImmediately();
    
    // Set up multiple intervals to ensure title persists
    const intervals = [
      setTimeout(() => updateTitleImmediately(), 0),
      setTimeout(() => updateTitleImmediately(), 50),
      setTimeout(() => updateTitleImmediately(), 100),
      setTimeout(() => updateTitleImmediately(), 200),
      setTimeout(() => updateTitleImmediately(), 500),
      setTimeout(() => updateTitleImmediately(), 1000),
      setTimeout(() => updateTitleImmediately(), 2000),
    ];
    
    return () => {
      intervals.forEach(clearTimeout);
    };
  }, [pathname]);
  
  useEffect(() => {
    const updatePageTitle = async () => {
      try {
        const result = await getActiveWarehouse();
        
        let pageTitle = 'WarehousePro';
        
        // Get page-specific title
        if (pathname?.startsWith('/dashboard')) {
          if (pathname === '/dashboard') {
            pageTitle = 'Dashboard';
          } else if (pathname.startsWith('/dashboard/inventory')) {
            pageTitle = 'Inventory Management';
          } else if (pathname.startsWith('/dashboard/warehouses')) {
            pageTitle = 'Warehouse Management';
          } else if (pathname.startsWith('/dashboard/orders')) {
            pageTitle = 'Order Management';
          } else if (pathname.startsWith('/dashboard/suppliers')) {
            pageTitle = 'Supplier Management';
          } else if (pathname.startsWith('/dashboard/reports')) {
            pageTitle = 'Reports & Analytics';
          } else if (pathname.startsWith('/dashboard/settings')) {
            pageTitle = 'Settings';
          } else {
            pageTitle = 'Inventory Management';
          }
        } else if (pathname?.startsWith('/auth')) {
          pageTitle = 'Authentication';
        } else if (pathname?.startsWith('/admin')) {
          pageTitle = 'Admin Panel';
        } else if (pathname?.startsWith('/inward')) {
          pageTitle = 'Inward Entry';
        }
        
        if (result.success && result.warehouse && result.warehouse.name) {
          // Store the successful warehouse name
          currentWarehouseRef.current = result.warehouse.name;
          
          // Store in localStorage for immediate access on refresh
          localStorage.setItem('activeWarehouse', JSON.stringify(result.warehouse));
          
          const newTitle = `${result.warehouse.name} - ${pageTitle}`;
          
          // Store the current title
          currentTitleRef.current = newTitle;
          
          // Force update the title multiple times to ensure it takes effect
          document.title = newTitle;
          
          // Use a more aggressive approach to ensure the title is set
          const updateIntervals = [0, 50, 100, 200, 500, 1000, 2000, 3000, 5000];
          updateIntervals.forEach(delay => {
            setTimeout(() => {
              document.title = newTitle;
            }, delay);
          });
          
          setTitleSet(true);
        } else {
          // No active warehouse found - use WarehousePro as the title
          currentWarehouseRef.current = null;
          
          // Clear localStorage since there's no active warehouse
          localStorage.removeItem('activeWarehouse');
          
          const newTitle = `WarehousePro - ${pageTitle}`;
          
          currentTitleRef.current = newTitle;
          document.title = newTitle;
          
          const updateIntervals = [0, 50, 100, 200, 500, 1000, 2000];
          updateIntervals.forEach(delay => {
            setTimeout(() => {
              document.title = newTitle;
            }, delay);
          });
          
          setTitleSet(true);
        }
      } catch (error) {
        // On error, use WarehousePro as fallback
        let pageTitle = 'WarehousePro';
        
        if (pathname?.startsWith('/dashboard')) {
          if (pathname === '/dashboard') {
            pageTitle = 'Dashboard';
          } else if (pathname.startsWith('/dashboard/inventory')) {
            pageTitle = 'Inventory Management';
          } else if (pathname.startsWith('/dashboard/warehouses')) {
            pageTitle = 'Warehouse Management';
          } else if (pathname.startsWith('/dashboard/orders')) {
            pageTitle = 'Order Management';
          } else if (pathname.startsWith('/dashboard/suppliers')) {
            pageTitle = 'Supplier Management';
          } else if (pathname.startsWith('/dashboard/reports')) {
            pageTitle = 'Reports & Analytics';
          } else if (pathname.startsWith('/dashboard/settings')) {
            pageTitle = 'Settings';
          } else {
            pageTitle = 'Inventory Management';
          }
        } else if (pathname?.startsWith('/auth')) {
          pageTitle = 'Authentication';
        } else if (pathname?.startsWith('/admin')) {
          pageTitle = 'Admin Panel';
        } else if (pathname?.startsWith('/inward')) {
          pageTitle = 'Inward Entry';
        }
        
        // Use WarehousePro when no warehouse is available
        currentWarehouseRef.current = null;
        localStorage.removeItem('activeWarehouse');
        
        const newTitle = `WarehousePro - ${pageTitle}`;
        
        currentTitleRef.current = newTitle;
        document.title = newTitle;
        
        const updateIntervals = [0, 50, 100, 200, 500, 1000, 2000];
        updateIntervals.forEach(delay => {
          setTimeout(() => {
            document.title = newTitle;
          }, delay);
        });
        
        setTitleSet(true);
      }
    };

    updatePageTitle();

    // Listen for warehouse updates
    const handleWarehouseUpdate = () => {
      updatePageTitle();
    };

    window.addEventListener('warehouse-updated', handleWarehouseUpdate);
    window.addEventListener('storage', (e) => {
      if (e.key === 'warehouse-updated' || e.key === 'active-warehouse-changed') {
        updatePageTitle();
      }
    });

    return () => {
      window.removeEventListener('warehouse-updated', handleWarehouseUpdate);
    };
  }, [pathname]); // Only depend on pathname to prevent infinite loops
  
  // Additional effect to ensure title is set after component mounts
  useEffect(() => {
    if (!titleSet) {
      const timer = setTimeout(() => {
        updatePageTitle();
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [titleSet]);
  
  // MutationObserver to watch for title changes and restore our title if needed
  useEffect(() => {
    if (typeof window !== 'undefined' && currentTitleRef.current) {
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'childList' && mutation.target === document.head) {
            // Check if title was changed by something else
            const titleElement = document.querySelector('title');
            if (titleElement && titleElement.textContent !== currentTitleRef.current) {
              setTimeout(() => {
                document.title = currentTitleRef.current;
              }, 0);
            }
          }
        });
      });

      observer.observe(document.head, {
        childList: true,
        subtree: true
      });

      return () => observer.disconnect();
    }
  }, [currentTitleRef.current]);
  
  // Continuous title monitoring to prevent override
  useEffect(() => {
    if (currentTitleRef.current) {
      const interval = setInterval(() => {
        if (document.title !== currentTitleRef.current) {
          document.title = currentTitleRef.current;
        }
      }, 1000);
      
      return () => clearInterval(interval);
    }
  }, [currentTitleRef.current]);
  
  // Function to update page title (for external calls)
  const updatePageTitle = async () => {
    try {
      const result = await getActiveWarehouse();
      
      let pageTitle = 'WarehousePro';
      
      // Get page-specific title
      if (pathname?.startsWith('/dashboard')) {
        if (pathname === '/dashboard') {
          pageTitle = 'Dashboard';
        } else if (pathname.startsWith('/dashboard/inventory')) {
          pageTitle = 'Inventory Management';
        } else if (pathname.startsWith('/dashboard/warehouses')) {
          pageTitle = 'Warehouse Management';
        } else if (pathname.startsWith('/dashboard/orders')) {
          pageTitle = 'Order Management';
        } else if (pathname.startsWith('/dashboard/suppliers')) {
          pageTitle = 'Supplier Management';
        } else if (pathname.startsWith('/dashboard/reports')) {
          pageTitle = 'Reports & Analytics';
        } else if (pathname.startsWith('/dashboard/settings')) {
          pageTitle = 'Settings';
        } else {
          pageTitle = 'Inventory Management';
        }
      } else if (pathname?.startsWith('/auth')) {
        pageTitle = 'Authentication';
      } else if (pathname?.startsWith('/admin')) {
        pageTitle = 'Admin Panel';
      } else if (pathname?.startsWith('/inward')) {
        pageTitle = 'Inward Entry';
      }
      
      if (result.success && result.warehouse && result.warehouse.name) {
        currentWarehouseRef.current = result.warehouse.name;
        
        // Store in localStorage for immediate access on refresh
        localStorage.setItem('activeWarehouse', JSON.stringify(result.warehouse));
        
        const newTitle = `${result.warehouse.name} - ${pageTitle}`;
        
        currentTitleRef.current = newTitle;
        document.title = newTitle;
        
        const updateIntervals = [0, 50, 100, 200, 500, 1000, 2000, 3000, 5000];
        updateIntervals.forEach(delay => {
          setTimeout(() => {
            document.title = newTitle;
          }, delay);
        });
        
        setTitleSet(true);
      } else {
        // No active warehouse found - use WarehousePro
        currentWarehouseRef.current = null;
        localStorage.removeItem('activeWarehouse');
        
        const newTitle = `WarehousePro - ${pageTitle}`;
        
        currentTitleRef.current = newTitle;
        document.title = newTitle;
        
        const updateIntervals = [0, 50, 100, 200, 500, 1000, 2000];
        updateIntervals.forEach(delay => {
          setTimeout(() => {
            document.title = newTitle;
          }, delay);
        });
        
        setTitleSet(true);
      }
    } catch (error) {
      // Error handling is silent to avoid console clutter
    }
  };
} 