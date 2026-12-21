"use client";

import { Activity, Cpu, RefreshCw, ShieldCheck, Zap } from "lucide-react";

interface HeaderProps {
  apiOnline: boolean | null;
  forceDemo: boolean;
  onToggleForceDemo: () => void;
  onReprobe: () => void;
  probing: boolean;
  activeTab: "playground" | "governance";
  onTabChange: (tab: "playground" | "governance") => void;
}

export function Header({
  apiOnline,
  forceDemo,
  onToggleForceDemo,
  onReprobe,
  probing,
  activeTab,
  onTabChange,
}: HeaderProps) {
  const isLiveMode = apiOnline === true && !forceDemo;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-sky-500/20 ring-1 ring-emerald-500/30">
            <Cpu className="h-5 w-5 text-emerald-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-white sm:text-lg">
                AI FinOps &amp; Model Router
              </h1>
              <span className="hidden rounded-full bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300 sm:inline-flex">
                v1.0
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Scikit-Learn complexity routing · Unit-economics governance · Cost vs. Latency SLA
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Primary Navigation Tabs */}
          <nav className="flex rounded-lg bg-slate-900 p-1 ring-1 ring-slate-800">
            <button
              onClick={() => onTabChange("playground")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "playground"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Zap className="h-3.5 w-3.5 text-emerald-400" />
              Live Playground
            </button>
            <button
              onClick={() => onTabChange("governance")}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "governance"
                  ? "bg-slate-800 text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
              PM Budget &amp; SLA
            </button>
          </nav>

          {/* Status Pill */}
          <div className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-1.5 ring-1 ring-slate-800">
            <span
              className={`h-2 w-2 rounded-full ${
                isLiveMode ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-amber-400"
              }`}
            />
            <span className="text-xs font-medium text-slate-200">
              {isLiveMode ? "Live FastAPI" : "Demo Mode"}
            </span>
            <button
              onClick={onToggleForceDemo}
              className="ml-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
              title="Switch between Live FastAPI (when running) and In-Browser Demo Mode"
            >
              {forceDemo ? "Use Live" : "Simulate"}
            </button>
            <button
              onClick={onReprobe}
              disabled={probing}
              className="text-slate-400 transition hover:text-white disabled:opacity-50"
              title="Re-check FastAPI /health endpoint"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${probing ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Subtle info strip when in Demo Mode */}
      {!isLiveMode && (
        <div className="border-t border-amber-500/15 bg-amber-500/5">
          <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-1.5 text-[11px] text-amber-200/90 sm:px-6 lg:px-8">
            <Activity className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span>
              <strong>In-Browser Demo Mode active:</strong> FastAPI backend not detected at{" "}
              <code className="rounded bg-amber-500/10 px-1 py-0.5 font-mono text-[10px]">
                localhost:8000
              </code>
              . Using deterministic ML simulator aligned with{" "}
              <code className="font-mono text-[10px]">data/training_data.py</code> so every feature
              works seamlessly on Vercel.
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
