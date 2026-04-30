'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from 'recharts';
import { useSession } from 'next-auth/react';
import English from '../../app/utils/language/English';
import Hindi from '../../app/utils/language/Hindi';
import Marathi from '../../app/utils/language/Marathi';

const data = [
  { month: 'Jan', inbound: 2400, outbound: 2100 },
  { month: 'Feb', inbound: 1398, outbound: 1200 },
  { month: 'Mar', inbound: 9800, outbound: 8900 },
  { month: 'Apr', inbound: 3908, outbound: 3200 },
  { month: 'May', inbound: 4800, outbound: 4100 },
  { month: 'Jun', inbound: 3800, outbound: 3400 },
  { month: 'Jul', inbound: 4300, outbound: 3900 },
];

export function InventoryChart() {
  const { data: session } = useSession();
  const preferredLanguage = session?.user?.preferredLanguage || 'en';
  const translations = preferredLanguage === 'hi' ? Hindi : preferredLanguage === 'mr' ? Marathi : English;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">{translations?.inventoryMovementTrends}</CardTitle>
        <p className="text-sm text-gray-500">{translations?.inboundVsOutbound}</p>
      </CardHeader>
      <CardContent>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: '#6B7280' }}
              />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'white',
                  border: '1px solid #E5E7EB',
                  borderRadius: '8px',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                }}
              />
              <Area
                type="monotone"
                dataKey="inbound"
                stackId="1"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.6}
                name={translations?.inbound}
              />
              <Area
                type="monotone"
                dataKey="outbound"
                stackId="1"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.6}
                name={translations?.outbound}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
