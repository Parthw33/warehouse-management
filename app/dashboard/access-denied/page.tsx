'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import AccessDenied from '../access-denied';
import { PageLoader } from '@/components/ui/global-loader';

function AccessDeniedContent() {
  const searchParams = useSearchParams();
  const restrictedPath = searchParams.get('path') || undefined;

  return <AccessDenied restrictedPath={restrictedPath} />;
}

export default function AccessDeniedPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <AccessDeniedContent />
    </Suspense>
  );
}

