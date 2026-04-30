import { NextResponse } from 'next/server';
import { fetchCapacityReport } from '@/app/actions/capacityReportActions';

/**
 * GET /api/warehouses/capacity-report
 * Returns warehouse capacity summary and breakdown for dashboard reporting.
 * Query params:
 * - type=allocation: Returns type-wise allocation data for pie chart
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');

    const result = await fetchCapacityReport({ type: type as any });
    return NextResponse.json(result);
  } catch (error: any) {
    if (error?.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.json({ error: 'Failed to generate capacity report.' }, { status: 500 });
  }
}