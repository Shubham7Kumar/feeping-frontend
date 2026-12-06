
"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatAxisValue(value) {
  return currencyFormatter.format(value);
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border bg-popover px-3 py-2 shadow-md">
      <p className="text-xs font-medium text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 text-sm font-semibold">
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
}

export default function CollectionOverview({ data = [] }) {
  // API returns monetary values as strings.
  // Recharts needs numeric values for its scale and bars.
  const chartData = data.map((item) => ({
    ...item,
    collected: Number(item.collected),
  }));

  const hasCollections = chartData.some(
    (item) => item.collected > 0,
  );

  return (
    <section className="rounded-xl border bg-card p-4 sm:p-6">
      <div className="mb-6">
        <h2 className="text-base font-semibold">
          Collection Overview
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Monthly fee collections · Current financial year
        </p>
      </div>

      {!hasCollections && (
        <div className="mb-4 rounded-lg bg-muted/50 px-3 py-2">
          <p className="text-xs text-muted-foreground">
            No fee collections recorded yet. Your monthly
            collection activity will appear here.
          </p>
        </div>
      )}

      <div className="h-[260px] w-full sm:h-[320px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{
              top: 8,
              right: 8,
              left: 8,
              bottom: 4,
            }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="var(--border)"
            />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
              tickMargin={10}
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
              tickFormatter={formatAxisValue}
              width={75}
            />

            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: "var(--muted)", opacity: 0.35 }}
            />

            <Bar
              dataKey="collected"
              name="Collected"
              fill="var(--primary)"
              radius={[5, 5, 0, 0]}
              maxBarSize={42}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
