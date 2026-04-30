import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="max-w-md w-full text-center space-y-6 border border-border rounded-2xl p-8 shadow-md bg-card">
        <div className="flex justify-center">
          <AlertTriangle className="h-14 w-14 text-destructive" />
        </div>
        <h1 className="text-2xl font-semibold text-foreground">Unauthorized Access</h1>
        <p className="text-sm text-muted-foreground">
          You do not have the required permissions to access this page. Please contact your
          administrator if you believe this is an error.
        </p>
        <Link href="/dashboard">
          <Button className="mt-4 w-full">Go Back to Dashboard</Button>
        </Link>
      </div>
    </main>
  );
}
