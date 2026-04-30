import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from '@/components/ui/sonner';
import { SessionProvider } from 'next-auth/react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { LoadingProvider } from '@/contexts/LoadingContext';
import PWAClientWrapper from './PWAClientWrapper';
import ClientLayout from './ClientLayout';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'WarehousePro - Inventory Management System',
  description: 'Modern warehouse inventory management system for efficient stock control',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="manifest" href="/manifest.json" />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Immediately set a dynamic title to prevent static metadata from showing
              (function() {
                // Try to get warehouse name from localStorage if available
                const storedWarehouse = localStorage.getItem('activeWarehouse');
                if (storedWarehouse) {
                  try {
                    const warehouse = JSON.parse(storedWarehouse);
                    if (warehouse && warehouse.name) {
                      document.title = warehouse.name + ' - Dashboard';
                      return;
                    }
                  } catch (e) {
                    // Ignore parsing errors
                  }
                }
                
                // Set a loading title immediately
                document.title = 'Loading...';
                
                // Set up continuous monitoring to prevent static metadata override
                const originalTitle = document.title;
                setInterval(function() {
                  if (document.title === 'WarehousePro - Inventory Management System' || 
                      document.title === 'WarehousePro - Inventory Man') {
                    document.title = originalTitle || 'Loading...';
                  }
                }, 100);
              })();
            `,
          }}
        />
      </head>
      <body className={inter.className} suppressHydrationWarning>
        <SessionProvider>
          <LanguageProvider>
            <LoadingProvider>
              <PWAClientWrapper>
                <ClientLayout interClassName={inter.className}>
                  <Toaster position="top-right" />
                  {children}
                </ClientLayout>
              </PWAClientWrapper>
            </LoadingProvider>
          </LanguageProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
