"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface DashboardChartsProps {
  data: Array<{ time: string; [key: string]: any }>;
  websites: string[];
}

const COLORS = ["#e08060", "#72a177", "#d8a13a", "#7c8aa8", "#b07aa1"];

export function DashboardCharts({ data, websites }: DashboardChartsProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || data.length === 0 || websites.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center px-6 text-center text-xs text-zinc-500">
        No checks yet. Once your sites are checked, response times will show up here.
      </div>
    );
  }

  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#332c26" vertical={false} />
          <XAxis
            dataKey="time"
            stroke="#877b6c"
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            stroke="#877b6c"
            fontSize={11}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}ms`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1a1714",
              borderColor: "#3c342d",
              borderRadius: "0.6rem",
              fontSize: "12px",
              color: "#f2eee7",
            }}
          />
          {websites.map((name, index) => (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={COLORS[index % COLORS.length]}
              strokeWidth={2}
              dot={{ r: 2.5, fill: COLORS[index % COLORS.length] }}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
