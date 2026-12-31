"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import type { RepaymentMonth } from "@/lib/types";
import { EmptyState } from "@/components/ui/States";

interface TooltipEntry {
  name?: string | number;
  value?: string | number;
  color?: string;
  dataKey?: string | number;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: readonly TooltipEntry[];
  label?: string | number;
}) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-xl border border-forest-900/10 bg-white px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-forest-900">{label}</p>
      {payload.map((item) => (
        <p key={String(item.dataKey)} className="mt-1 flex items-center gap-1.5 text-ink-soft">
          <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
          {item.name}: <span className="font-semibold text-forest-900">{item.value}</span>
        </p>
      ))}
    </div>
  );
}

export function RepaymentChart({ data }: { data: RepaymentMonth[] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No repayment history yet"
        description="Complete a few contribution cycles and your on-time record will be charted here."
        className="border-forest-900/10 bg-cream/60 py-10"
      />
    );
  }

  return (
    <div
      className="h-64 w-full sm:h-72"
      role="img"
      aria-label="Stacked bar chart of monthly repayments over the last 12 months, split into on-time and late contributions."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -18, bottom: 0 }} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="#0F3D2E" strokeOpacity={0.08} />
          <XAxis
            dataKey="month"
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#69675f", fontSize: 11 }}
            interval="preserveStartEnd"
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#69675f", fontSize: 11 }}
            width={40}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(15,61,46,0.05)" }} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, color: "#45443f", paddingTop: 8 }}
          />
          <Bar dataKey="onTime" name="On time" stackId="repayments" fill="#275c47" radius={[0, 0, 4, 4]} />
          <Bar dataKey="late" name="Late" stackId="repayments" fill="#E0A526" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
