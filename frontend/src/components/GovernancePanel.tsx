"use client";

import { useMemo } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Gauge,
  ShieldCheck,
  Sliders,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  buildParetoCurve,
  evaluateThresholds,
  findRecommendedThresholdsForCap,
  formatUsd,
  MODEL_SPECS,
  RoutingThresholds,
} from "@/lib/routerEngine";

interface GovernancePanelProps {
  thresholds: RoutingThresholds;
  onThresholdsChange: (next: RoutingThresholds) => void;
  monthlyCapUsd: number;
  onMonthlyCapChange: (cap: number) => void;
  monthlyRequests: number;
  onMonthlyRequestsChange: (vol: number) => void;
  slaP95TargetMs: number;
  onSlaP95TargetChange: (ms: number) => void;
}

export function GovernancePanel({
  thresholds,
  onThresholdsChange,
  monthlyCapUsd,
  onMonthlyCapChange,
  monthlyRequests,
  onMonthlyRequestsChange,
  slaP95TargetMs,
  onSlaP95TargetChange,
}: GovernancePanelProps) {
  const projection = useMemo(
    () => evaluateThresholds(thresholds, monthlyRequests),
    [thresholds, monthlyRequests]
  );

  const paretoData = useMemo(() => buildParetoCurve(monthlyRequests), [monthlyRequests]);

  const budgetUtilizationPct =
    monthlyCapUsd > 0 ? (projection.monthlyRoutedUsd / monthlyCapUsd) * 100 : 0;
  const isOverBudget = projection.monthlyRoutedUsd > monthlyCapUsd;
  const isNearBudget = !isOverBudget && budgetUtilizationPct >= 85;
  const isSlaBreached = projection.blendedP95Ms > slaP95TargetMs;

  const recommended = useMemo(
    () => findRecommendedThresholdsForCap(monthlyCapUsd, monthlyRequests),
    [monthlyCapUsd, monthlyRequests]
  );

  const tierDistributionData = [
    {
      name: "Economy",
      requests: Math.round((projection.ecoShare / 100) * monthlyRequests),
      share: Number(projection.ecoShare.toFixed(1)),
      color: MODEL_SPECS.economy.accentHex,
    },
    {
      name: "Balanced",
      requests: Math.round((projection.balShare / 100) * monthlyRequests),
      share: Number(projection.balShare.toFixed(1)),
      color: MODEL_SPECS.balanced.accentHex,
    },
    {
      name: "Frontier",
      requests: Math.round((projection.frontShare / 100) * monthlyRequests),
      share: Number(projection.frontShare.toFixed(1)),
      color: MODEL_SPECS.frontier.accentHex,
    },
  ];

  const spendComparisonData = [
    {
      name: "Always-Frontier",
      cost: Math.round(projection.monthlyFrontierUsd),
      color: "#64748b",
    },
    {
      name: "Routed Policy",
      cost: Math.round(projection.monthlyRoutedUsd),
      color: isOverBudget ? "#f43f5e" : "#10b981",
    },
    {
      name: "Budget Cap",
      cost: Math.round(monthlyCapUsd),
      color: "#f59e0b",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      {isOverBudget ? (
        <div className="flex flex-col gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <div>
              <h3 className="text-sm font-semibold text-rose-200">
                Projected Spend Exceeds Monthly Budget Cap
              </h3>
              <p className="text-xs text-rose-200/80">
                Current policy projects{" "}
                <strong className="tabular-nums">
                  {formatUsd(projection.monthlyRoutedUsd, 0)}/mo
                </strong>{" "}
                vs.{" "}
                <strong className="tabular-nums">{formatUsd(monthlyCapUsd, 0)}/mo</strong> cap (
                {budgetUtilizationPct.toFixed(0)}% utilization). Raise complexity thresholds to
                shift more traffic to Economy/Balanced.
              </p>
            </div>
          </div>
          <button
            onClick={() => onThresholdsChange(recommended)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-rose-400"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Apply Optimal Guard ({recommended.ecoToBalanced.toFixed(2)} /{" "}
            {recommended.balancedToFrontier.toFixed(2)})
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
            <div>
              <h3 className="text-sm font-semibold text-emerald-200">
                {isNearBudget ? "Budget Healthy (Approaching Cap)" : "Unit Economics Within Governance Policy"}
              </h3>
              <p className="text-xs text-emerald-200/75">
                Saving{" "}
                <strong className="tabular-nums">
                  {formatUsd(projection.monthlySavingsUsd, 0)}/mo ({projection.savingsPct.toFixed(1)}%)
                </strong>{" "}
                vs. Always-Frontier while retaining{" "}
                <strong className="tabular-nums">
                  {projection.weightedQuality.toFixed(1)}%
                </strong>{" "}
                weighted quality index.
              </p>
            </div>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
              isSlaBreached
                ? "bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30"
                : "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {isSlaBreached ? "p95 SLA Warning" : "p95 SLA Passing"}
          </span>
        </div>
      )}

      {/* Top Executive Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Projected Monthly Spend</span>
            <DollarSign className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-white">
            {formatUsd(projection.monthlyRoutedUsd, 0)}
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className={`h-full rounded-full transition-all ${
                isOverBudget
                  ? "bg-rose-500"
                  : isNearBudget
                    ? "bg-amber-400"
                    : "bg-emerald-400"
              }`}
              style={{ width: `${Math.min(100, budgetUtilizationPct)}%` }}
            />
          </div>
          <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
            {budgetUtilizationPct.toFixed(1)}% of {formatUsd(monthlyCapUsd, 0)} cap ·{" "}
            ${projection.costPer1kReqUsd.toFixed(2)}/1k req
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span>Monthly Savings vs. Frontier</span>
            <TrendingDown className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-emerald-400">
            {formatUsd(projection.monthlySavingsUsd, 0)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-200/80 tabular-nums">
            {projection.savingsPct.toFixed(1)}% gross margin saved (
            {formatUsd(projection.monthlySavingsUsd * 12, 0)}/yr)
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Weighted Quality Index</span>
            <Sparkles className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-white">
            {projection.weightedQuality.toFixed(1)}
            <span className="text-sm font-normal text-slate-400">%</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Frontier baseline = 100.0% · Economy = 86.5%
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Blended p50 / p95 Latency</span>
            <Gauge className="h-4 w-4 text-slate-500" />
          </div>
          <p
            className={`mt-2 text-2xl font-semibold tabular-nums ${
              isSlaBreached ? "text-amber-400" : "text-white"
            }`}
          >
            {projection.blendedP50Ms}
            <span className="text-sm font-normal text-slate-400"> / </span>
            {projection.blendedP95Ms}
            <span className="text-xs font-normal text-slate-400"> ms</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-400 tabular-nums">
            SLA target: p95 ≤ {slaP95TargetMs} ms
          </p>
        </div>
      </div>

      {/* Interactive Controls Panel */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-emerald-400" />
          <h2 className="text-sm font-semibold text-white">
            Policy Controls &amp; Complexity Thresholds
          </h2>
        </div>
        <p className="mt-1 text-xs text-slate-400">
          Adjust budget caps, traffic volume, and routing cutoffs. Changes recalculate the entire
          30-prompt benchmark, Pareto curve, and Live Playground decisions in real time.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {/* Monthly Budget Cap */}
          <div className="space-y-2 rounded-lg bg-slate-950/60 p-4 ring-1 ring-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">Monthly Budget Cap</label>
              <span className="font-mono text-xs font-semibold tabular-nums text-amber-300">
                ${monthlyCapUsd.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={250}
              max={15000}
              step={250}
              value={monthlyCapUsd}
              onChange={(e) => onMonthlyCapChange(Number(e.target.value))}
              className="finops-slider w-full"
            />
            <div className="flex justify-between text-[10px] text-slate-500 tabular-nums">
              <span>$250</span>
              <span>$15,000</span>
            </div>
          </div>

          {/* Monthly Request Volume */}
          <div className="space-y-2 rounded-lg bg-slate-950/60 p-4 ring-1 ring-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">Monthly Requests</label>
              <span className="font-mono text-xs font-semibold tabular-nums text-sky-300">
                {(monthlyRequests / 1000).toFixed(0)}k
              </span>
            </div>
            <input
              type="range"
              min={50000}
              max={2000000}
              step={50000}
              value={monthlyRequests}
              onChange={(e) => onMonthlyRequestsChange(Number(e.target.value))}
              className="finops-slider w-full"
            />
            <div className="flex justify-between text-[10px] text-slate-500 tabular-nums">
              <span>50k</span>
              <span>2M</span>
            </div>
          </div>

          {/* Eco -> Balanced Threshold */}
          <div className="space-y-2 rounded-lg bg-slate-950/60 p-4 ring-1 ring-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">Economy → Balanced</label>
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald-400">
                {thresholds.ecoToBalanced.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.05}
              max={0.85}
              step={0.01}
              value={thresholds.ecoToBalanced}
              onChange={(e) => {
                const nextEco = Number(e.target.value);
                onThresholdsChange({
                  ecoToBalanced: nextEco,
                  balancedToFrontier: Math.max(nextEco + 0.05, thresholds.balancedToFrontier),
                });
              }}
              className="finops-slider w-full"
            />
            <p className="text-[10px] text-slate-500">
              Prompts below score go to <span className="text-emerald-400">Economy</span>
            </p>
          </div>

          {/* Balanced -> Frontier Threshold */}
          <div className="space-y-2 rounded-lg bg-slate-950/60 p-4 ring-1 ring-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-slate-300">Balanced → Frontier</label>
              <span className="font-mono text-xs font-semibold tabular-nums text-violet-400">
                {thresholds.balancedToFrontier.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.15}
              max={0.99}
              step={0.01}
              value={thresholds.balancedToFrontier}
              onChange={(e) => {
                const nextFront = Number(e.target.value);
                onThresholdsChange({
                  ecoToBalanced: Math.min(thresholds.ecoToBalanced, nextFront - 0.05),
                  balancedToFrontier: nextFront,
                });
              }}
              className="finops-slider w-full"
            />
            <p className="text-[10px] text-slate-500">
              Prompts ≥ score escalate to <span className="text-violet-400">Frontier</span>
            </p>
          </div>
        </div>

        {/* SLA Target Row */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-400">Target Blended p95 SLA:</span>
            {[900, 1200, 1500, 2000].map((ms) => (
              <button
                key={ms}
                onClick={() => onSlaP95TargetChange(ms)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-medium tabular-nums transition ${
                  slaP95TargetMs === ms
                    ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-500/40"
                    : "bg-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                ≤ {ms}ms
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Quick Presets:</span>
            <button
              onClick={() =>
                onThresholdsChange({ ecoToBalanced: 0.55, balancedToFrontier: 0.85 })
              }
              className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-emerald-300 hover:bg-slate-700"
            >
              Cost-First
            </button>
            <button
              onClick={() =>
                onThresholdsChange({ ecoToBalanced: 0.35, balancedToFrontier: 0.7 })
              }
              className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-sky-300 hover:bg-slate-700"
            >
              Balanced
            </button>
            <button
              onClick={() =>
                onThresholdsChange({ ecoToBalanced: 0.2, balancedToFrontier: 0.5 })
              }
              className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-violet-300 hover:bg-slate-700"
            >
              Quality-First
            </button>
          </div>
        </div>
      </section>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cost vs Quality Pareto Curve */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-6">
          <h3 className="text-sm font-semibold text-white">Cost vs. Quality Trade-Off Curve</h3>
          <p className="mt-0.5 text-xs text-slate-400">
            Projected monthly spend ($) vs. weighted quality retention (%) across routing policies
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={paretoData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  axisLine={{ stroke: "#334155" }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  domain={[84, 101]}
                  tick={{ fill: "#38bdf8", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tick={{ fill: "#10b981", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#f1f5f9",
                  }}
                />
                <ReferenceLine
                  yAxisId="right"
                  y={monthlyCapUsd}
                  stroke="#f59e0b"
                  strokeDasharray="4 4"
                  label={{
                    value: `Cap $${monthlyCapUsd}`,
                    fill: "#f59e0b",
                    fontSize: 10,
                    position: "insideTopRight",
                  }}
                />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="quality"
                  name="Quality %"
                  stroke="#38bdf8"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#38bdf8" }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="monthlyCost"
                  name="Monthly Cost ($)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#10b981" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Tier Distribution */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-3">
          <h3 className="text-sm font-semibold text-white">Traffic Split by Tier</h3>
          <p className="mt-0.5 text-xs text-slate-400">Share of monthly requests</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tierDistributionData} margin={{ top: 10, right: 10, left: -16, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 11 }}
                  axisLine={{ stroke: "#334155" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, "Traffic Share"]}
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#f1f5f9",
                  }}
                />
                <Bar dataKey="share" radius={[6, 6, 0, 0]}>
                  {tierDistributionData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Monthly Spend vs Frontier & Cap */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-3">
          <h3 className="text-sm font-semibold text-white">Monthly Spend vs. Cap</h3>
          <p className="mt-0.5 text-xs text-slate-400">USD projection</p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spendComparisonData} margin={{ top: 10, right: 10, left: -6, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  axisLine={{ stroke: "#334155" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#94a3b8", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value: number) => [`$${value.toLocaleString()}`, "Monthly USD"]}
                  contentStyle={{
                    backgroundColor: "#0f172a",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#f1f5f9",
                  }}
                />
                <Bar dataKey="cost" radius={[6, 6, 0, 0]}>
                  {spendComparisonData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Model Tier Economics Reference Table */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <h3 className="text-sm font-semibold text-white">Model Tier Unit-Economics Catalog</h3>
        <p className="mt-0.5 text-xs text-slate-400">
          Pricing and SLA reference specs used by the router and in-browser Demo Mode simulator.
        </p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="pb-2.5 pr-4 font-medium">Tier</th>
                <th className="pb-2.5 px-3 font-medium">Reference Model</th>
                <th className="pb-2.5 px-3 font-medium text-right">Input / 1M</th>
                <th className="pb-2.5 px-3 font-medium text-right">Output / 1M</th>
                <th className="pb-2.5 px-3 font-medium text-right">p50 / p95</th>
                <th className="pb-2.5 px-3 font-medium text-right">Quality Index</th>
                <th className="pb-2.5 pl-3 font-medium text-right">Routed Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {(["economy", "balanced", "frontier"] as const).map((tier) => {
                const spec = MODEL_SPECS[tier];
                const share =
                  tier === "economy"
                    ? projection.ecoShare
                    : tier === "balanced"
                      ? projection.balShare
                      : projection.frontShare;
                return (
                  <tr key={tier}>
                    <td className="py-3 pr-4 font-semibold" style={{ color: spec.accentHex }}>
                      {spec.label}
                    </td>
                    <td className="px-3 py-3 font-mono text-slate-300">{spec.modelId}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-300">
                      ${spec.inputCostPer1M.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-300">
                      ${spec.outputCostPer1M.toFixed(2)}
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-300">
                      {spec.p50LatencyMs} / {spec.p95LatencyMs} ms
                    </td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums text-slate-200">
                      {spec.qualityIndex.toFixed(1)}%
                    </td>
                    <td className="pl-3 py-3 text-right font-mono tabular-nums text-white">
                      {share.toFixed(1)}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
