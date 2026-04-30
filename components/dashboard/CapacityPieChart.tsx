"use client";

import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";

interface CapacityPieChartProps {
  filled: number;
  available: number;
  percentFilled: number;
  alert: "none" | "warning" | "full";
}

const COLORS = ["#2563eb", "#e5e7eb"];
const ALERT_COLORS = ["#dc2626", "#e5e7eb"];
const WARNING_COLORS = ["#facc15", "#e5e7eb"];

export default function CapacityPieChart({ filled, available, percentFilled, alert }: CapacityPieChartProps) {
  const data = [
    { name: "Filled", value: filled },
    { name: "Available", value: available },
  ];
  let colors = COLORS;
  if (alert === "full") colors = ALERT_COLORS;
  else if (alert === "warning") colors = WARNING_COLORS;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={90}
          label={({ percent }) => `${Math.round(percent * 100)}%`}
        >
          {data.map((entry, idx) => (
            <Cell key={`cell-${idx}`} fill={colors[idx % colors.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value: number, name: string) => [value, name]} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
