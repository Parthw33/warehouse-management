'use client';

import { useEffect, useState } from 'react';
import { WarehousesClient } from './components/WarehousesClient';
import { getWarehouse } from '@/app/actions/warehouseActions';
import { getUsers } from '@/app/actions/userActions';
import { type User, type Warehouses } from '@/types/warehouse';
import { WarehouseCardSkeleton } from './loading';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import AccessDenied from '../access-denied';
import { hasRouteAccess } from '@/lib/route-permissions';

export default function WarehousesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const userRole = session?.user?.role || 'viewer';

  const [warehouse, setWarehouse] = useState<Warehouses | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Check access control - show access denied page if not authorized
  if (status !== 'loading' && !hasRouteAccess(userRole, '/dashboard/warehouses')) {
    return <AccessDenied restrictedPath="/dashboard/warehouses" />;
  }

  const fetchData = async () => {
    try {
      setLoading(true);

      const warehouseResult = await getWarehouse();
      if (warehouseResult.success) {
        const warehouse: Warehouses = {
          ...warehouseResult.warehouse,
          manager: warehouseResult.warehouse.manager
            ? {
                id: warehouseResult.warehouse.manager.id,
                name: warehouseResult.warehouse.manager.name || '',
                email: warehouseResult.warehouse.manager.email,
              }
            : null,
        };
        setWarehouse(warehouse);
      }

      const usersResult = await getUsers();
      const convertedUsers: User[] = usersResult.users.map((user: any) => ({
        id: user.id,
        name: user.name || '',
        email: user.email,
        role: user.role,
      }));
      setUsers(convertedUsers);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?.role === 'admin' || session?.user?.role === 'superAdmin') {
      fetchData();
    }
  }, [refreshTrigger, session]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as any).refreshWarehouses = refreshWarehouses;
    }
  }, []);

  const refreshWarehouses = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  if (loading || status === 'loading') {
    return <WarehouseCardSkeleton />;
  }

  // Get the logged-in user's ID from session
  const currentUserId = session?.user?.id;
  return (
    <div className="p-4">
      <LanguageProvider>
        <WarehousesClient warehouse={warehouse} users={users} currentUserId={currentUserId} />
      </LanguageProvider>
    </div>
  );
}
