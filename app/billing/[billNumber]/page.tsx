'use client';

import { useParams, useRouter } from 'next/navigation';
import BillReceipt from '@/components/billing/BillReceipt';

export default function BillDetailPage() {
  const router = useRouter();
  const params = useParams();
  const billNumber = params.billNumber as string;

  return <BillReceipt billNumber={billNumber} onClose={() => router.push('/billing')} />;
}


