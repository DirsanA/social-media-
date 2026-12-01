import { BarChart3, Eye, Layers, TrendingUp } from "lucide-react";
import { formatNumber } from "@/lib/posts-storage";
import type { DashboardStats } from "@/types/post";

export function AdminStats({ stats }: { stats: DashboardStats }) {
  const growthPercent =
    stats.startingViews > 0
      ? ((stats.totalIncrease / stats.startingViews) * 100).toFixed(1)
      : null;

  const isPositive = stats.totalIncrease >= 0;

  const cards = [
    {
      label: "Total Posts",
      fullLabel: "Total Uploaded Posts",
      value: formatNumber(stats.totalPosts),
      hint: "Live on homepage",
      icon: Layers,
      accent: "text-zinc-700 bg-zinc-100 border-zinc-200",
    },
    {
      label: "Starting Views",
      fullLabel: "Starting Video Views",
      value: formatNumber(stats.startingViews),
      hint: "Initial baseline",
      icon: BarChart3,
      accent: "text-zinc-700 bg-zinc-100 border-zinc-200",
    },
    {
      label: "Current Views",
      fullLabel: "Current Video Views",
      value: formatNumber(stats.currentViews),
      hint: "Latest reported total",
      icon: Eye,
      accent: "text-blue-600 bg-blue-50 border-blue-200/80",
    },
    {
      label: "View Increase",
      fullLabel: "Total Increase in Views",
      value: `${isPositive ? "+" : ""}${formatNumber(stats.totalIncrease)}`,
      hint:
        growthPercent !== null
          ? `${isPositive ? "+" : ""}${growthPercent}% vs. start`
          : "Current minus start",
      icon: TrendingUp,
      accent: isPositive
        ? "text-blue-600 bg-blue-50 border-blue-200/80"
        : "text-rose-600 bg-rose-50 border-rose-200/80",
      valueColor: isPositive ? "text-blue-600" : "text-rose-600",
      highlight: isPositive,
    },
  ];

  return (
    <section
      aria-label="Dashboard statistics"
      className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.fullLabel}
            className={`rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(9,9,11,0.03)] transition-colors sm:p-5 ${
              card.highlight
                ? "border-blue-200/80 bg-gradient-to-b from-blue-50/40 to-white"
                : "border-zinc-200/90 hover:border-zinc-300"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-[11px] font-medium text-zinc-500 sm:text-xs">
                <span className="sm:hidden">{card.label}</span>
                <span className="hidden sm:inline">{card.fullLabel}</span>
              </span>
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border ${card.accent}`}
              >
                <Icon className="h-3.5 w-3.5" />
              </span>
            </div>

            <p
              className={`mt-2.5 font-mono text-xl font-semibold tracking-tight tabular-nums sm:mt-3 sm:text-2xl ${
                card.valueColor ?? "text-zinc-950"
              }`}
            >
              {card.value}
            </p>
            <p className="mt-1 truncate text-[11px] text-zinc-500 sm:text-xs">
              {card.hint}
            </p>
          </div>
        );
      })}
    </section>
  );
}
