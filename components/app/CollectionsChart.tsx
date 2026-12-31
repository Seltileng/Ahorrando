"use client";

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { BarChart3 } from "lucide-react";
import type { AdminOverview } from "@/lib/types";
import { formatNaira, formatRlusd } from "@/lib/format";
import { EmptyState } from "@/components/ui/States";

interface TooltipEntry {
  value?: string | number;
  payload?: { amount?: number };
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
  const amount = Number(payload[0]?.payload?.amount ?? payload[0]?.value ?? 0);
  return (
    <div className="rounded-xl border border-forest-900/10 bg-white px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-forest-900">{label}</p>
      <p className="mt-1 text-ink-soft">
        Collected: <span className="font-semibold text-forest-900">{formatRlusd(amount)}</span>
      </p>
      <p className="mt-0.5 text-[11px] text-ink-muted">
        ≈ {formatNaira(amount)} · sample rate
      </p>
    </div>
  );
}

export function CollectionsChart({ data }: { data: AdminOverview["monthlyCollections"] }) {
  if (data.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No collections to show"
        description="Monthly collection totals for the cooperative will appear here once circles start contributing."
        className="border-forest-900/10 bg-cream/60 py-10"
      />
    );
  }

  return (
    <div
      className="h-56 w-full sm:h-64"
      role="img"
      aria-label="Bar chart of monthly collections in RLUSD over the last six months."
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -14, bottom: 0 }} barCategoryGap="34%">
          <CartesianGrid vertical={false} stroke="#0F3D2E" strokeOpacity={0.08} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: "#69675f", fontSize: 11 }} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tick={{ fill: "#69675f", fontSize: 11 }}
            width={44}
            tickFormatter={(value: number) => `${Math.round(value / 100) / 10}k`}
          />
          <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(15,61,46,0.05)" }} />
          <Bar dataKey="amount" name="Collected" fill="#0F3D2E" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
