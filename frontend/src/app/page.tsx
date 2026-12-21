"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { PlaygroundPanel } from "@/components/PlaygroundPanel";
import { GovernancePanel } from "@/components/GovernancePanel";
import {
  BENCHMARK_30_PROMPTS,
  probeFastApiHealth,
  routePrompt,
  RouteResult,
  RoutingThresholds,
} from "@/lib/routerEngine";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"playground" | "governance">("playground");
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [probing, setProbing] = useState(false);
  const [forceDemo, setForceDemo] = useState(false);

  // Governance policy state (shared across both Playground & Governance panels)
  const [thresholds, setThresholds] = useState<RoutingThresholds>({
    ecoToBalanced: 0.35,
    balancedToFrontier: 0.7,
  });
  const [monthlyCapUsd, setMonthlyCapUsd] = useState(2500);
  const [monthlyRequests, setMonthlyRequests] = useState(500000);
  const [slaP95TargetMs, setSlaP95TargetMs] = useState(1200);

  // Playground execution state
  const [history, setHistory] = useState<RouteResult[]>([]);
  const [latestResult, setLatestResult] = useState<RouteResult | null>(null);
  const [runningSingle, setRunningSingle] = useState(false);
  const [runningBatch, setRunningBatch] = useState(false);
  const [batchProgress, setBatchProgress] = useState(0);

  const checkHealth = useCallback(async () => {
    setProbing(true);
    const online = await probeFastApiHealth(1200);
    setApiOnline(online);
    setProbing(false);
  }, []);

  // Probe FastAPI once on mount and seed initial showcase prompts in Demo Mode
  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  useEffect(() => {
    let cancelled = false;
    async function seedInitial() {
      const seeds = [
        { prompt: "What is the capital of France?", category: "Factual" },
        {
          prompt: "Compare JWT sessions versus server-side opaque tokens for a B2B SaaS app.",
          category: "Reasoning",
        },
        {
          prompt:
            "Design a caching layer for a distributed database to reduce read latency by 80%.",
          category: "Architecture",
        },
      ];
      const results: RouteResult[] = [];
      for (const s of seeds) {
        const res = await routePrompt(s.prompt, thresholds, {
          forceDemo: true,
          category: s.category,
        });
        results.push(res);
      }
      if (!cancelled) {
        setHistory(results.reverse());
        setLatestResult(results[0] ?? null);
      }
    }
    seedInitial();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRunPrompt = async (prompt: string) => {
    setRunningSingle(true);
    const shouldForceDemo = forceDemo || apiOnline !== true;
    const result = await routePrompt(prompt, thresholds, { forceDemo: shouldForceDemo });
    setLatestResult(result);
    setHistory((prev) => [result, ...prev]);
    setRunningSingle(false);
  };

  const handleRunBatch = async () => {
    setRunningBatch(true);
    setBatchProgress(0);
    const shouldForceDemo = forceDemo || apiOnline !== true;
    const newResults: RouteResult[] = [];

    for (let i = 0; i < BENCHMARK_30_PROMPTS.length; i++) {
      const item = BENCHMARK_30_PROMPTS[i];
      const result = await routePrompt(item.prompt, thresholds, {
        forceDemo: shouldForceDemo,
        category: item.category,
      });
      newResults.push(result);
      setBatchProgress(i + 1);
      setLatestResult(result);
      // Slight visual pacing in demo mode so users see live progress
      if (shouldForceDemo) {
        await new Promise((r) => setTimeout(r, 25));
      }
    }

    setHistory((prev) => [...newResults.reverse(), ...prev]);
    setRunningBatch(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
    setLatestResult(null);
  };

  return (
    <div className="min-h-screen bg-[#090d16]">
      <Header
        apiOnline={apiOnline}
        forceDemo={forceDemo}
        onToggleForceDemo={() => setForceDemo((v) => !v)}
        onReprobe={checkHealth}
        probing={probing}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {activeTab === "playground" ? (
          <PlaygroundPanel
            thresholds={thresholds}
            history={history}
            latestResult={latestResult}
            runningSingle={runningSingle}
            runningBatch={runningBatch}
            batchProgress={batchProgress}
            onRunPrompt={handleRunPrompt}
            onRunBatch={handleRunBatch}
            onClearHistory={handleClearHistory}
          />
        ) : (
          <GovernancePanel
            thresholds={thresholds}
            onThresholdsChange={setThresholds}
            monthlyCapUsd={monthlyCapUsd}
            onMonthlyCapChange={setMonthlyCapUsd}
            monthlyRequests={monthlyRequests}
            onMonthlyRequestsChange={setMonthlyRequests}
            slaP95TargetMs={slaP95TargetMs}
            onSlaP95TargetChange={setSlaP95TargetMs}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-slate-800/80 py-6 text-center text-[11px] text-slate-500">
        AI FinOps &amp; Model Router · FastAPI + Scikit-Learn Backend · Next.js TypeScript
        Dashboard with Automatic In-Browser Demo Mode
      </footer>
    </div>
  );
}
