"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn, formatBDT } from "@/lib/utils";

const BRAND = "#0e7159";
const BRAND_LIGHT = "#41c89e";
const EMBER = "#ff6810";
const VIOLET = "#7c3aed";
const SKY = "#0ea5e9";
const ROSE = "#f43f5e";
export const PIE_COLORS = [BRAND, EMBER, SKY, VIOLET, ROSE, BRAND_LIGHT, "#f59e0b", "#64748b"];

const tooltipStyle = {
  borderRadius: 12,
  border: "1px solid #e9eeec",
  background: "#fff",
  fontSize: 12,
  boxShadow: "0 18px 40px -28px rgba(0,0,0,.4)",
  color: "#2b3734",
};

function Frame({ children, height = 240 }: { children: React.ReactNode; height?: number }) {
  return (
    <div style={{ width: "100%", height }} className="[&_.recharts-surface]:outline-none">
      <ResponsiveContainer width="100%" height="100%">
        {children as any}
      </ResponsiveContainer>
    </div>
  );
}

/* ------------------------------ line chart ------------------------------ */

export function TrendChart({
  data,
  xKey = "label",
  yKey = "value",
  format = (v: number) => formatBDT(v, true),
  height = 240,
}: {
  data: Record<string, any>[];
  xKey?: string;
  yKey?: string;
  format?: (v: number) => string;
  height?: number;
}) {
  if (!data?.length) return <Empty height={height} />;
  return (
    <Frame height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e9eeec" vertical={false} />
        <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: "#667d77" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#667d77" }} tickLine={false} axisLine={false} tickFormatter={(v) => format(v as number)} />
        <Tooltip contentStyle={tooltipStyle} formatter={(v: any) => [format(Number(v)), yKey]} />
        <Line
          type="monotone"
          dataKey={yKey}
          stroke={BRAND}
          strokeWidth={3}
          dot={{ r: 4, fill: "#fff", stroke: BRAND, strokeWidth: 2 }}
          activeDot={{ r: 6, fill: EMBER, stroke: "#fff", strokeWidth: 2 }}
        />
      </LineChart>
    </Frame>
  );
}

/* ------------------------------ bar chart ------------------------------- */

export function BarChartCard({
  data,
  xKey = "label",
  yKey = "value",
  format = (v: number) => String(v),
  color = BRAND,
  height = 240,
}: {
  data: Record<string, any>[];
  xKey?: string;
  yKey?: string;
  format?: (v: number) => string;
  color?: string;
  height?: number;
}) {
  if (!data?.length) return <Empty height={height} />;
  return (
    <Frame height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e9eeec" vertical={false} />
        <XAxis dataKey={xKey} tick={{ fontSize: 11, fill: "#667d77" }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fontSize: 11, fill: "#667d77" }} tickLine={false} axisLine={false} tickFormatter={(v) => format(v as number)} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#eefbf6" }} formatter={(v: any) => [format(Number(v)), yKey]} />
        <Bar dataKey={yKey} fill={color} radius={[8, 8, 0, 0]} maxBarSize={46} />
      </BarChart>
    </Frame>
  );
}

/* ------------------------------- pie chart ------------------------------ */

export function PieChartCard({
  data,
  nameKey = "name",
  valueKey = "value",
  height = 240,
}: {
  data: Record<string, any>[];
  nameKey?: string;
  valueKey?: string;
  height?: number;
}) {
  if (!data?.length) return <Empty height={height} />;
  const total = data.reduce((a, b) => a + Number(b[valueKey] ?? 0), 0);

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div style={{ width: "100%", height, minWidth: 200 }} className="max-w-56 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey={valueKey}
              nameKey={nameKey}
              innerRadius={52}
              outerRadius={82}
              paddingAngle={3}
              stroke="#fff"
              strokeWidth={2}
            >
              {data.map((_, i) => (
                <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className="min-w-40 flex-1 space-y-2">
        {data.map((d, i) => (
          <li key={String(d[nameKey])} className="flex items-center gap-2 text-sm">
            <span
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
            />
            <span className="min-w-0 flex-1 truncate text-ink-600">{d[nameKey]}</span>
            <span className="font-bold text-ink-900">{d[valueKey]}</span>
            <span className="w-12 text-right text-xs text-ink-400">
              {total ? Math.round((Number(d[valueKey]) / total) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------- empty --------------------------------- */

function Empty({ height }: { height: number }) {
  return (
    <div
      className="flex items-center justify-center rounded-xl border border-dashed border-ink-200 text-xs font-semibold text-ink-400"
      style={{ height }}
    >
      No data yet
    </div>
  );
}

/* --------------------------- month formatting --------------------------- */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Converts `[{_id:{y,m}, orders, revenue}]` from the API into chart rows. */
export function monthlyRows(rows: any[] | undefined, key: string = "revenue") {
  return (rows ?? []).map((r) => ({
    label: `${MONTHS[(r._id?.m ?? 1) - 1]} ${String(r._id?.y ?? "").slice(-2)}`,
    value: r[key] ?? 0,
  }));
}

export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export { cn };
