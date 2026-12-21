"use client";

import { useMemo, useState } from "react";
import {
  Clock,
  DollarSign,
  Gauge,
  Layers,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import {
  BENCHMARK_30_PROMPTS,
  formatUsd,
  MODEL_SPECS,
  ModelTier,
  PRESET_PROMPTS,
  RouteResult,
  RoutingThresholds,
} from "@/lib/routerEngine";

interface PlaygroundPanelProps {
  thresholds: RoutingThresholds;
  history: RouteResult[];
  latestResult: RouteResult | null;
  runningSingle: boolean;
  runningBatch: boolean;
  batchProgress: number;
  onRunPrompt: (prompt: string) => void;
  onRunBatch: () => void;
  onClearHistory: () => void;
}

const TIER_STYLES: Record<ModelTier, { badge: string; bar: string; text: string }> = {
  economy: {
    badge: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
    bar: "bg-emerald-400",
    text: "text-emerald-400",
  },
  balanced: {
    badge: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
    bar: "bg-sky-400",
    text: "text-sky-400",
  },
  frontier: {
    badge: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
    bar: "bg-violet-400",
    text: "text-violet-400",
  },
};

export function PlaygroundPanel({
  thresholds,
  history,
  latestResult,
  runningSingle,
  runningBatch,
  batchProgress,
  onRunPrompt,
  onRunBatch,
  onClearHistory,
}: PlaygroundPanelProps) {
  const [promptText, setPromptText] = useState(
    "Design a caching layer for a distributed database to reduce read latency by 80%."
  );
  const [tierFilter, setTierFilter] = useState<"all" | ModelTier>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const sessionStats = useMemo(() => {
    const total = history.length;
    const routedTotal = history.reduce((acc, r) => acc + r.routedCostUsd, 0);
    const frontierTotal = history.reduce((acc, r) => acc + r.frontierCostUsd, 0);
    const savingsTotal = Math.max(0, frontierTotal - routedTotal);
    const savingsPct = frontierTotal > 0 ? (savingsTotal / frontierTotal) * 100 : 0;
    const ecoCount = history.filter((r) => r.selectedTier === "economy").length;
    const balCount = history.filter((r) => r.selectedTier === "balanced").length;
    const frontCount = history.filter((r) => r.selectedTier === "frontier").length;
    const avgP50 =
      total > 0 ? Math.round(history.reduce((a, r) => a + r.p50LatencyMs, 0) / total) : 0;
    const avgP95 =
      total > 0 ? Math.round(history.reduce((a, r) => a + r.p95LatencyMs, 0) / total) : 0;

    return {
      total,
      routedTotal,
      frontierTotal,
      savingsTotal,
      savingsPct,
      ecoCount,
      balCount,
      frontCount,
      avgP50,
      avgP95,
    };
  }, [history]);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      if (tierFilter !== "all" && item.selectedTier !== tierFilter) return false;
      if (searchQuery.trim() && !item.prompt.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [history, tierFilter, searchQuery]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptText.trim() || runningSingle) return;
    onRunPrompt(promptText.trim());
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Routed Requests</span>
            <Layers className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-white">
            {sessionStats.total}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            <span className="text-emerald-400">{sessionStats.ecoCount} Eco</span> ·{" "}
            <span className="text-sky-400">{sessionStats.balCount} Bal</span> ·{" "}
            <span className="text-violet-400">{sessionStats.frontCount} Front</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Session Cost vs. Frontier</span>
            <DollarSign className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-white">
            {formatUsd(sessionStats.routedTotal, 4)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Always-Frontier baseline:{" "}
            <span className="tabular-nums text-slate-200">
              {formatUsd(sessionStats.frontierTotal, 4)}
            </span>
          </p>
        </div>

        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4">
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span>Net Dollar Savings</span>
            <TrendingDown className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-emerald-400">
            {formatUsd(sessionStats.savingsTotal, 4)}
          </p>
          <p className="mt-1 text-[11px] text-emerald-200/80 tabular-nums">
            {sessionStats.savingsPct.toFixed(1)}% cost reduction achieved
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Blended Latency (p50 / p95)</span>
            <Clock className="h-4 w-4 text-slate-500" />
          </div>
          <p className="mt-2 text-2xl font-semibold tabular-nums text-white">
            {sessionStats.avgP50}
            <span className="text-sm font-normal text-slate-400"> ms</span>
            <span className="mx-1.5 text-slate-600">/</span>
            <span className="text-lg text-slate-300">{sessionStats.avgP95}</span>
            <span className="text-xs font-normal text-slate-400"> ms</span>
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            Active cutoffs: {thresholds.ecoToBalanced.toFixed(2)} /{" "}
            {thresholds.balancedToFrontier.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Main Playground Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Prompt Input & Presets */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">Live Prompt Router Playground</h2>
              <p className="text-xs text-slate-400">
                Enter any prompt or run the {BENCHMARK_30_PROMPTS.length}-prompt benchmark batch.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onRunBatch}
                disabled={runningBatch || runningSingle}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/15 px-3 py-1.5 text-xs font-medium text-sky-300 ring-1 ring-sky-500/30 transition hover:bg-sky-500/25 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {runningBatch
                  ? `Running (${batchProgress}/${BENCHMARK_30_PROMPTS.length})…`
                  : "Run 30-Prompt Benchmark"}
              </button>
              <button
                type="button"
                onClick={onClearHistory}
                disabled={runningBatch}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 transition hover:bg-slate-700 hover:text-white disabled:opacity-50"
                title="Clear session logs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              rows={4}
              placeholder="Paste a user prompt to classify its complexity and inspect routing economics..."
              className="w-full resize-none rounded-lg border border-slate-700/80 bg-slate-950/80 px-3.5 py-3 text-sm text-slate-100 placeholder-slate-500 focus:border-emerald-500/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {PRESET_PROMPTS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setPromptText(preset.prompt)}
                    className="rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-1 text-[11px] text-slate-300 transition hover:border-slate-500 hover:text-white"
                  >
                    {preset.label}{" "}
                    <span className="text-slate-500">({preset.hint})</span>
                  </button>
                ))}
              </div>

              <button
                type="submit"
                disabled={runningSingle || runningBatch || !promptText.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-sm transition hover:bg-emerald-400 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {runningSingle ? "Routing…" : "Route Prompt"}
              </button>
            </div>
          </form>

          {/* Batch progress bar */}
          {runningBatch && (
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                <span>Executing 30-prompt benchmark suite</span>
                <span className="tabular-nums">
                  {batchProgress} / {BENCHMARK_30_PROMPTS.length}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-400 to-violet-400 transition-all duration-150"
                  style={{
                    width: `${(batchProgress / BENCHMARK_30_PROMPTS.length) * 100}%`,
                  }}
                />
              </div>
            </div>
          )}
        </section>

        {/* Right: Latest Routing Decision Card */}
        <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-white">Latest Routing Decision</h2>
            {latestResult && (
              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-slate-300">
                {latestResult.mode === "live" ? "FastAPI Live" : "Demo Simulator"}
              </span>
            )}
          </div>

          {!latestResult ? (
            <div className="mt-8 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 py-10 text-center">
              <Gauge className="h-8 w-8 text-slate-600" />
              <p className="mt-2 text-xs text-slate-400">
                Submit a prompt or run the 30-prompt batch to inspect routing telemetry.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Tier & Model */}
              <div className="flex items-center justify-between rounded-lg bg-slate-950/70 p-3 ring-1 ring-slate-800">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-slate-500">
                    Selected Tier
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-200">
                    {latestResult.modelUsed}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 ${
                    TIER_STYLES[latestResult.selectedTier].badge
                  }`}
                >
                  {MODEL_SPECS[latestResult.selectedTier].label}
                </span>
              </div>

              {/* Complexity Gauge */}
              <div>
                <div className="mb-1.5 flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">Complexity Score</span>
                  <span className="font-mono text-sm font-semibold tabular-nums text-white">
                    {latestResult.complexityScore.toFixed(4)}
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      TIER_STYLES[latestResult.selectedTier].bar
                    }`}
                    style={{ width: `${latestResult.complexityScore * 100}%` }}
                  />
                  {/* Threshold marker ticks */}
                  <div
                    className="absolute top-0 h-full w-0.5 bg-white/70"
                    style={{ left: `${thresholds.ecoToBalanced * 100}%` }}
                    title={`Eco→Bal threshold (${thresholds.ecoToBalanced})`}
                  />
                  <div
                    className="absolute top-0 h-full w-0.5 bg-white/70"
                    style={{ left: `${thresholds.balancedToFrontier * 100}%` }}
                    title={`Bal→Front threshold (${thresholds.balancedToFrontier})`}
                  />
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-slate-500 tabular-nums">
                  <span>0.00 (Economy)</span>
                  <span>
                    {thresholds.ecoToBalanced.toFixed(2)} /{" "}
                    {thresholds.balancedToFrontier.toFixed(2)}
                  </span>
                  <span>1.00 (Frontier)</span>
                </div>
              </div>

              {/* Cost & Latency Breakdown */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-lg bg-slate-950/60 p-2.5 ring-1 ring-slate-800">
                  <p className="text-[10px] uppercase tracking-wide text-slate-500">
                    p50 / p95 Latency
                  </p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-slate-100">
                    {latestResult.p50LatencyMs}ms / {latestResult.p95LatencyMs}ms
                  </p>
                  <p className="text-[10px] text-slate-500 tabular-nums">
                    Observed: {latestResult.observedLatencyMs}ms
                  </p>
                </div>

                <div className="rounded-lg bg-emerald-500/5 p-2.5 ring-1 ring-emerald-500/20">
                  <p className="text-[10px] uppercase tracking-wide text-emerald-300/80">
                    Saved vs. Frontier
                  </p>
                  <p className="mt-1 text-sm font-semibold tabular-nums text-emerald-400">
                    {formatUsd(latestResult.savingsUsd, 5)}
                  </p>
                  <p className="text-[10px] text-emerald-300/70 tabular-nums">
                    {latestResult.savingsPct.toFixed(1)}% saved ·{" "}
                    {latestResult.inputTokens + latestResult.outputTokens} tok
                  </p>
                </div>
              </div>

              {/* Cost comparison micro-row */}
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  Routed:{" "}
                  <strong className="font-mono text-slate-200">
                    {formatUsd(latestResult.routedCostUsd, 5)}
                  </strong>
                </span>
                <span>
                  Always-Frontier:{" "}
                  <strong className="font-mono text-slate-300">
                    {formatUsd(latestResult.frontierCostUsd, 5)}
                  </strong>
                </span>
              </div>

              {/* Rationale & Preview */}
              <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-300">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                  Routing Rationale
                </p>
                <p className="mt-1 text-slate-300">{latestResult.rationale}</p>
                <p className="mt-2 border-t border-slate-800 pt-2 text-[11px] text-slate-400">
                  {latestResult.responsePreview}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Request Audit Log Table */}
      <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Routing Audit Log</h2>
            <p className="text-xs text-slate-400">
              Showing {filteredHistory.length} of {history.length} routed requests
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter prompts..."
                className="rounded-lg border border-slate-700 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500/60 focus:outline-none"
              />
            </div>
            <div className="flex rounded-lg bg-slate-950 p-0.5 ring-1 ring-slate-800">
              {(["all", "economy", "balanced", "frontier"] as const).map((tier) => (
                <button
                  key={tier}
                  onClick={() => setTierFilter(tier)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                    tierFilter === tier
                      ? "bg-slate-800 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="pb-2.5 pr-4 font-medium">Prompt</th>
                <th className="pb-2.5 px-3 font-medium">Score</th>
                <th className="pb-2.5 px-3 font-medium">Tier</th>
                <th className="pb-2.5 px-3 font-medium text-right">p50 / p95</th>
                <th className="pb-2.5 px-3 font-medium text-right">Routed Cost</th>
                <th className="pb-2.5 px-3 font-medium text-right">Frontier Cost</th>
                <th className="pb-2.5 pl-3 font-medium text-right">Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {filteredHistory.slice(0, 60).map((row) => (
                <tr key={row.id} className="transition hover:bg-slate-800/35">
                  <td className="max-w-sm truncate py-2.5 pr-4 text-slate-200" title={row.prompt}>
                    {row.category && (
                      <span className="mr-2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400">
                        {row.category}
                      </span>
                    )}
                    {row.prompt}
                  </td>
                  <td className="px-3 py-2.5 font-mono tabular-nums text-slate-300">
                    {row.complexityScore.toFixed(3)}
                  </td>
                  <td className="px-3 py-2.5">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ${
                        TIER_STYLES[row.selectedTier].badge
                      }`}
                    >
                      {MODEL_SPECS[row.selectedTier].label}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-300">
                    {row.p50LatencyMs} / {row.p95LatencyMs} ms
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-200">
                    {formatUsd(row.routedCostUsd, 5)}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono tabular-nums text-slate-500">
                    {formatUsd(row.frontierCostUsd, 5)}
                  </td>
                  <td className="pl-3 py-2.5 text-right font-mono tabular-nums text-emerald-400">
                    -{formatUsd(row.savingsUsd, 5)}{" "}
                    <span className="text-[10px] text-emerald-300/70">
                      ({row.savingsPct.toFixed(0)}%)
                    </span>
                  </td>
                </tr>
              ))}
              {filteredHistory.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-xs text-slate-500">
                    No matching requests in log.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
