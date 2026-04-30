'use client';

import dynamic from 'next/dynamic';
import { Toaster as HotToaster } from 'react-hot-toast';

const PWAInstallPrompt = dynamic(
  () => import('@/components/PWAInstallPrompt').then((mod) => mod.PWAInstallPrompt),
  { ssr: false }
);

const PWAUpdateNotification = dynamic(
  () => import('@/components/PWAUpdateNotification').then((mod) => mod.PWAUpdateNotification),
  { ssr: false }
);

export default function PWAClientWrapper({ children }: { children: React.ReactNode }) {
  return (
    <>
      <HotToaster position="bottom-right" />
      <PWAInstallPrompt />
      <PWAUpdateNotification />
      {children}
    </>
  );
}
