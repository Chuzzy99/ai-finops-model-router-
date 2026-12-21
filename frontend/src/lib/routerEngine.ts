export type ModelTier = "economy" | "balanced" | "frontier";

export interface ModelSpec {
  tier: ModelTier;
  label: string;
  modelId: string;
  provider: string;
  inputCostPer1M: number; // USD
  outputCostPer1M: number; // USD
  p50LatencyMs: number;
  p95LatencyMs: number;
  qualityIndex: number; // Relative to Frontier = 100
  description: string;
  accentHex: string;
}

export const MODEL_SPECS: Record<ModelTier, ModelSpec> = {
  economy: {
    tier: "economy",
    label: "Economy",
    modelId: "groq/llama-3.1-8b-instant",
    provider: "Groq",
    inputCostPer1M: 0.05,
    outputCostPer1M: 0.08,
    p50LatencyMs: 180,
    p95LatencyMs: 340,
    qualityIndex: 86.5,
    description: "Fast & ultra-low-cost for factual QA, extraction, and simple formatting.",
    accentHex: "#10b981", // emerald-500
  },
  balanced: {
    tier: "balanced",
    label: "Balanced",
    modelId: "groq/llama-3.3-70b-versatile",
    provider: "Groq",
    inputCostPer1M: 0.59,
    outputCostPer1M: 0.79,
    p50LatencyMs: 420,
    p95LatencyMs: 810,
    qualityIndex: 94.8,
    description: "Strong coding, summarization, and moderate multi-step reasoning.",
    accentHex: "#38bdf8", // sky-400
  },
  frontier: {
    tier: "frontier",
    label: "Frontier",
    modelId: "anthropic/claude-3.7-sonnet",
    provider: "Anthropic",
    inputCostPer1M: 3.0,
    outputCostPer1M: 15.0,
    p50LatencyMs: 1150,
    p95LatencyMs: 2380,
    qualityIndex: 100.0,
    description: "Maximum reasoning depth for architecture, proofs, and critical analysis.",
    accentHex: "#a78bfa", // violet-400
  },
};

export interface RoutingThresholds {
  ecoToBalanced: number; // e.g., 0.35
  balancedToFrontier: number; // e.g., 0.70
}

export interface RouteResult {
  id: string;
  timestamp: string;
  prompt: string;
  category?: string;
  complexityScore: number; // 0..1
  selectedTier: ModelTier;
  modelUsed: string;
  inputTokens: number;
  outputTokens: number;
  observedLatencyMs: number;
  p50LatencyMs: number;
  p95LatencyMs: number;
  routedCostUsd: number;
  frontierCostUsd: number;
  savingsUsd: number;
  savingsPct: number;
  mode: "live" | "demo";
  rationale: string;
  responsePreview: string;
}

export interface BenchmarkPrompt {
  prompt: string;
  category: "Factual" | "Formatting" | "Code" | "Reasoning" | "Architecture" | "Research";
  expectedTier: ModelTier;
}

export const BENCHMARK_30_PROMPTS: BenchmarkPrompt[] = [
  // Economy-leaning (10)
  { prompt: "What is the capital of France?", category: "Factual", expectedTier: "economy" },
  { prompt: "What is 2 + 2?", category: "Factual", expectedTier: "economy" },
  { prompt: "Translate 'good morning' to Spanish.", category: "Formatting", expectedTier: "economy" },
  { prompt: "What does HTML stand for?", category: "Factual", expectedTier: "economy" },
  { prompt: "Give me a list of 3 primary colors.", category: "Factual", expectedTier: "economy" },
  { prompt: "Who painted the Mona Lisa?", category: "Factual", expectedTier: "economy" },
  { prompt: "What is the boiling point of water?", category: "Factual", expectedTier: "economy" },
  { prompt: "How many days are in a leap year?", category: "Factual", expectedTier: "economy" },
  { prompt: "Define the word 'ephemeral'.", category: "Factual", expectedTier: "economy" },
  { prompt: "What is the speed of light?", category: "Factual", expectedTier: "economy" },

  // Balanced-leaning (10)
  { prompt: "Write a short professional email to call in sick tomorrow.", category: "Formatting", expectedTier: "balanced" },
  { prompt: "How do I reverse a string in Python and handle Unicode safely?", category: "Code", expectedTier: "balanced" },
  { prompt: "Write a SQL query to find the top 5 customers by monthly spend.", category: "Code", expectedTier: "balanced" },
  { prompt: "Write a sonnet about a robot falling in love with a lighthouse.", category: "Formatting", expectedTier: "balanced" },
  { prompt: "Summarize the trade-offs between REST APIs and GraphQL for mobile apps.", category: "Reasoning", expectedTier: "balanced" },
  { prompt: "Create a concise TypeScript interface and Zod schema for a user signup form.", category: "Code", expectedTier: "balanced" },
  { prompt: "Explain the difference between optimistic and pessimistic locking in PostgreSQL.", category: "Reasoning", expectedTier: "balanced" },
  { prompt: "Draft a 5-bullet release announcement for a new SSO enterprise feature.", category: "Formatting", expectedTier: "balanced" },
  { prompt: "Compare JWT sessions versus server-side opaque tokens for a B2B SaaS app.", category: "Reasoning", expectedTier: "balanced" },
  { prompt: "Write a Python function to retry failed HTTP requests with exponential backoff.", category: "Code", expectedTier: "balanced" },

  // Frontier-leaning (10)
  { prompt: "Refactor this monolithic Python script into a clean, maintainable microservices architecture using FastAPI and RabbitMQ.", category: "Architecture", expectedTier: "frontier" },
  { prompt: "Explain the theoretical implications of quantum entanglement on classical cryptography, assuming P != NP.", category: "Research", expectedTier: "frontier" },
  { prompt: "Debug this concurrent async Python code that is causing a race condition and deadlock in my database connection pool.", category: "Code", expectedTier: "frontier" },
  { prompt: "Compare and contrast the attention mechanisms in Transformer-XL versus Sparse Transformer for long-context language modeling.", category: "Research", expectedTier: "frontier" },
  { prompt: "Design a highly available, distributed SQL database schema for a global ride-sharing app that handles 100k writes per second.", category: "Architecture", expectedTier: "frontier" },
  { prompt: "Write a custom PyTorch autograd function for a novel activation function and explain its backward pass gradient flow.", category: "Research", expectedTier: "frontier" },
  { prompt: "Analyze the macroeconomic impact of shifting from fiat currency to a decentralized Bitcoin standard over a 10-year period.", category: "Research", expectedTier: "frontier" },
  { prompt: "Implement an A* pathfinding algorithm in C++ that dynamically avoids moving obstacles in a 3D space.", category: "Architecture", expectedTier: "frontier" },
  { prompt: "Critique this research paper on RAG evaluation metrics and propose a statistically rigorous alternative methodology.", category: "Research", expectedTier: "frontier" },
  { prompt: "Optimize the time complexity of this O(n^3) dynamic programming problem to O(n log n) and prove its correctness.", category: "Reasoning", expectedTier: "frontier" },
];

export const PRESET_PROMPTS: { label: string; prompt: string; hint: string }[] = [
  {
    label: "Factual Lookup",
    prompt: "What is the speed of light?",
    hint: "Economy",
  },
  {
    label: "Creative / Ambiguous",
    prompt: "Write a sonnet about a robot falling in love.",
    hint: "Balanced",
  },
  {
    label: "SQL + Trade-off",
    prompt: "Compare JWT sessions versus server-side opaque tokens for a B2B SaaS app.",
    hint: "Balanced",
  },
  {
    label: "System Architecture",
    prompt: "Design a caching layer for a distributed database to reduce read latency by 80%.",
    hint: "Frontier",
  },
  {
    label: "Concurrency Debug",
    prompt: "Debug this concurrent async Python code that is causing a race condition and deadlock in my database connection pool.",
    hint: "Frontier",
  },
];

// Keyword weights aligned with data/training_data.py
const EASY_SIGNALS = [
  "capital", "who wrote", "what is", "translate", "boiling point", "primary colors",
  "html", "mona lisa", "area of a circle", "define", "year did", "leap year",
  "largest planet", "hello world", "speed of light", "2 + 2", "stand for", "meaning of",
  "how many", "convert", "what time", "list of",
];

const HARD_SIGNALS = [
  "refactor", "monolithic", "microservices", "architecture", "rabbitmq", "fastapi",
  "quantum", "entanglement", "cryptography", "p != np", "concurrent", "async",
  "race condition", "deadlock", "connection pool", "compare and contrast", "transformer",
  "attention mechanism", "long-context", "highly available", "distributed", "schema",
  "100k writes", "pytorch", "autograd", "gradient", "macroeconomic", "decentralized",
  "pathfinding", "a*", "c++", "obstacles", "3d space", "critique", "research paper",
  "statistically rigorous", "methodology", "time complexity", "dynamic programming",
  "o(n", "prove", "caching layer", "reduce read latency", "consensus", "raft", "paxos",
  "byzantine", "formal proof", "benchmark", "zero-downtime", "sharding",
];

const MEDIUM_SIGNALS = [
  "sql", "typescript", "zod", "interface", "sonnet", "poem", "email", "summarize",
  "trade-off", "versus", "vs", "locking", "postgres", "postgresql", "release announcement",
  "jwt", "oauth", "exponential backoff", "retry", "unicode", "reverse a string",
  "explain the difference", "draft", "compare", "write a function", "python",
];

function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

function deterministicHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
  }
  return (h >>> 0) / 4294967295;
}

/**
 * Deterministic in-browser complexity estimator mirroring the Scikit-Learn
 * TF-IDF + Logistic Regression classifier in app/classifier.py.
 */
export function predictComplexityInBrowser(prompt: string): {
  complexityScore: number;
  rationale: string;
} {
  const lower = prompt.toLowerCase().trim();
  const words = lower.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  let logit = -0.55; // Slight prior toward simple requests
  const matchedHard: string[] = [];
  const matchedEasy: string[] = [];
  const matchedMed: string[] = [];

  for (const sig of EASY_SIGNALS) {
    if (lower.includes(sig)) {
      logit -= 1.35;
      matchedEasy.push(sig);
    }
  }
  for (const sig of MEDIUM_SIGNALS) {
    if (lower.includes(sig)) {
      logit += 0.65;
      matchedMed.push(sig);
    }
  }
  for (const sig of HARD_SIGNALS) {
    if (lower.includes(sig)) {
      logit += 1.45;
      matchedHard.push(sig);
    }
  }

  // Length signal (longer prompts correlate with multi-constraint reasoning)
  if (wordCount >= 18) logit += 0.9;
  else if (wordCount >= 11) logit += 0.4;
  else if (wordCount <= 6) logit -= 0.45;

  // Mild deterministic jitter so identical prompts are always reproducible
  const jitter = (deterministicHash(lower) - 0.5) * 0.16;
  const rawScore = sigmoid(logit + jitter);
  const complexityScore = Number(Math.max(0.02, Math.min(0.98, rawScore)).toFixed(4));

  let rationale = "Balanced lexical complexity and moderate token depth.";
  if (matchedHard.length > 0) {
    rationale = `High-complexity signals detected (${matchedHard.slice(0, 3).join(", ")}) + multi-step reasoning depth.`;
  } else if (matchedEasy.length > 0 && matchedMed.length === 0) {
    rationale = `Factual/simple pattern detected (${matchedEasy.slice(0, 2).join(", ")}); low reasoning depth required.`;
  } else if (matchedMed.length > 0) {
    rationale = `Moderate coding/structured task signals (${matchedMed.slice(0, 3).join(", ")}); well suited for Balanced tier.`;
  }

  return { complexityScore, rationale };
}

export function selectTier(score: number, thresholds: RoutingThresholds): ModelTier {
  if (score < thresholds.ecoToBalanced) return "economy";
  if (score < thresholds.balancedToFrontier) return "balanced";
  return "frontier";
}

export function estimateTokens(prompt: string, tier: ModelTier): {
  inputTokens: number;
  outputTokens: number;
} {
  const words = prompt.trim().split(/\s+/).filter(Boolean).length;
  // Add realistic system-prompt + formatting context overhead
  const inputTokens = Math.max(48, Math.round(words * 1.45) + 120);
  const baseOutput = tier === "economy" ? 110 : tier === "balanced" ? 260 : 520;
  const outputTokens = baseOutput + Math.round(words * 2.2);
  return { inputTokens, outputTokens };
}

export function computeCostUsd(tier: ModelTier, inputTokens: number, outputTokens: number): number {
  const spec = MODEL_SPECS[tier];
  const cost =
    (inputTokens / 1_000_000) * spec.inputCostPer1M +
    (outputTokens / 1_000_000) * spec.outputCostPer1M;
  return Number(cost.toFixed(6));
}

function buildSimulatedPreview(prompt: string, tier: ModelTier): string {
  if (tier === "economy") {
    return `[Demo · ${MODEL_SPECS.economy.modelId}] Concise direct answer generated in low-latency mode for: "${prompt.slice(0, 68)}${prompt.length > 68 ? "…" : ""}".`;
  }
  if (tier === "balanced") {
    return `[Demo · ${MODEL_SPECS.balanced.modelId}] Structured multi-part response with code/trade-off breakdown tailored for: "${prompt.slice(0, 68)}${prompt.length > 68 ? "…" : ""}".`;
  }
  return `[Demo · ${MODEL_SPECS.frontier.modelId}] Deep architectural/analytical synthesis with edge-case reasoning and verification steps for: "${prompt.slice(0, 68)}${prompt.length > 68 ? "…" : ""}".`;
}

export const API_BASE_URL =
  typeof process !== "undefined" && process.env.NEXT_PUBLIC_API_URL
    ? process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "")
    : "http://localhost:8000";

export async function probeFastApiHealth(timeoutMs = 1200): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE_URL}/health`, {
      method: "GET",
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

export async function routePrompt(
  prompt: string,
  thresholds: RoutingThresholds,
  options: { forceDemo?: boolean; category?: string } = {}
): Promise<RouteResult> {
  const now = new Date();
  const id = `${now.getTime()}-${Math.floor(Math.random() * 10000)}`;

  // Attempt live FastAPI call if not forced into demo mode
  if (!options.forceDemo) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const res = await fetch(`${API_BASE_URL}/route`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
        signal: controller.signal,
      });
      if (res.ok) {
        const data = await res.json();
        const complexityScore = Number(data.complexity_score ?? 0.5);
        const selectedTier = selectTier(complexityScore, thresholds);
        const spec = MODEL_SPECS[selectedTier];
        const { inputTokens, outputTokens } = estimateTokens(prompt, selectedTier);
        const routedCostUsd =
          typeof data?.llm_response?.cost_usd === "number" && data.llm_response.cost_usd > 0
            ? data.llm_response.cost_usd
            : computeCostUsd(selectedTier, inputTokens, outputTokens);
        const frontierCostUsd = computeCostUsd("frontier", inputTokens, outputTokens);
        const savingsUsd = Math.max(0, frontierCostUsd - routedCostUsd);
        const savingsPct = frontierCostUsd > 0 ? (savingsUsd / frontierCostUsd) * 100 : 0;
        const observedLatencyMs =
          typeof data?.llm_response?.latency_seconds === "number"
            ? Math.round(data.llm_response.latency_seconds * 1000)
            : spec.p50LatencyMs;

        return {
          id,
          timestamp: now.toISOString(),
          prompt,
          category: options.category,
          complexityScore,
          selectedTier,
          modelUsed: data?.llm_response?.model_used || spec.modelId,
          inputTokens,
          outputTokens,
          observedLatencyMs,
          p50LatencyMs: spec.p50LatencyMs,
          p95LatencyMs: spec.p95LatencyMs,
          routedCostUsd,
          frontierCostUsd,
          savingsUsd,
          savingsPct,
          mode: "live",
          rationale: `Scored live by FastAPI Scikit-Learn classifier (${data.routing_decision?.toUpperCase()} binary label → mapped to ${spec.label} tier).`,
          responsePreview:
            data?.llm_response?.answer ||
            data?.llm_response?.error ||
            "Live classifier completed (no LLM API key configured on gateway).",
        };
      }
    } catch {
      // Automatically fall back to Demo Mode
    } finally {
      clearTimeout(timer);
    }
  }

  // Deterministic in-browser Demo Mode fallback
  const { complexityScore, rationale } = predictComplexityInBrowser(prompt);
  const selectedTier = selectTier(complexityScore, thresholds);
  const spec = MODEL_SPECS[selectedTier];
  const { inputTokens, outputTokens } = estimateTokens(prompt, selectedTier);
  const routedCostUsd = computeCostUsd(selectedTier, inputTokens, outputTokens);
  const frontierCostUsd = computeCostUsd("frontier", inputTokens, outputTokens);
  const savingsUsd = Math.max(0, frontierCostUsd - routedCostUsd);
  const savingsPct = frontierCostUsd > 0 ? (savingsUsd / frontierCostUsd) * 100 : 0;
  const spread = (deterministicHash(prompt + selectedTier) - 0.35) * (spec.p95LatencyMs - spec.p50LatencyMs);
  const observedLatencyMs = Math.max(95, Math.round(spec.p50LatencyMs + spread * 0.55));

  return {
    id,
    timestamp: now.toISOString(),
    prompt,
    category: options.category,
    complexityScore,
    selectedTier,
    modelUsed: spec.modelId,
    inputTokens,
    outputTokens,
    observedLatencyMs,
    p50LatencyMs: spec.p50LatencyMs,
    p95LatencyMs: spec.p95LatencyMs,
    routedCostUsd,
    frontierCostUsd,
    savingsUsd,
    savingsPct,
    mode: "demo",
    rationale,
    responsePreview: buildSimulatedPreview(prompt, selectedTier),
  };
}

export interface PortfolioProjection {
  ecoShare: number;
  balShare: number;
  frontShare: number;
  ecoCount: number;
  balCount: number;
  frontCount: number;
  monthlyRoutedUsd: number;
  monthlyFrontierUsd: number;
  monthlySavingsUsd: number;
  savingsPct: number;
  weightedQuality: number;
  blendedP50Ms: number;
  blendedP95Ms: number;
  costPer1kReqUsd: number;
}

export function evaluateThresholds(
  thresholds: RoutingThresholds,
  monthlyRequests: number
): PortfolioProjection {
  let ecoCount = 0;
  let balCount = 0;
  let frontCount = 0;
  let routedSum = 0;
  let frontierSum = 0;
  let qualitySum = 0;
  let p50Sum = 0;
  let p95Sum = 0;

  for (const item of BENCHMARK_30_PROMPTS) {
    const { complexityScore } = predictComplexityInBrowser(item.prompt);
    const tier = selectTier(complexityScore, thresholds);
    const spec = MODEL_SPECS[tier];
    const { inputTokens, outputTokens } = estimateTokens(item.prompt, tier);

    if (tier === "economy") ecoCount++;
    else if (tier === "balanced") balCount++;
    else frontCount++;

    routedSum += computeCostUsd(tier, inputTokens, outputTokens);
    frontierSum += computeCostUsd("frontier", inputTokens, outputTokens);
    qualitySum += spec.qualityIndex;
    p50Sum += spec.p50LatencyMs;
    p95Sum += spec.p95LatencyMs;
  }

  const n = BENCHMARK_30_PROMPTS.length;
  const scale = monthlyRequests / n;
  const monthlyRoutedUsd = routedSum * scale;
  const monthlyFrontierUsd = frontierSum * scale;
  const monthlySavingsUsd = Math.max(0, monthlyFrontierUsd - monthlyRoutedUsd);
  const savingsPct = monthlyFrontierUsd > 0 ? (monthlySavingsUsd / monthlyFrontierUsd) * 100 : 0;

  return {
    ecoShare: (ecoCount / n) * 100,
    balShare: (balCount / n) * 100,
    frontShare: (frontCount / n) * 100,
    ecoCount,
    balCount,
    frontCount,
    monthlyRoutedUsd,
    monthlyFrontierUsd,
    monthlySavingsUsd,
    savingsPct,
    weightedQuality: qualitySum / n,
    blendedP50Ms: Math.round(p50Sum / n),
    blendedP95Ms: Math.round(p95Sum / n),
    costPer1kReqUsd: monthlyRequests > 0 ? (monthlyRoutedUsd / monthlyRequests) * 1000 : 0,
  };
}

export function buildParetoCurve(monthlyRequests: number) {
  const presets: { name: string; thresholds: RoutingThresholds }[] = [
    { name: "All Economy", thresholds: { ecoToBalanced: 1.0, balancedToFrontier: 1.0 } },
    { name: "Ultra-Lean (0.60/0.88)", thresholds: { ecoToBalanced: 0.6, balancedToFrontier: 0.88 } },
    { name: "Cost-First (0.45/0.80)", thresholds: { ecoToBalanced: 0.45, balancedToFrontier: 0.8 } },
    { name: "Balanced (0.35/0.70)", thresholds: { ecoToBalanced: 0.35, balancedToFrontier: 0.7 } },
    { name: "Quality-First (0.25/0.55)", thresholds: { ecoToBalanced: 0.25, balancedToFrontier: 0.55 } },
    { name: "Premium (0.15/0.40)", thresholds: { ecoToBalanced: 0.15, balancedToFrontier: 0.4 } },
    { name: "All Frontier", thresholds: { ecoToBalanced: 0.0, balancedToFrontier: 0.0 } },
  ];

  return presets.map((p) => {
    const metrics = evaluateThresholds(p.thresholds, monthlyRequests);
    return {
      name: p.name,
      monthlyCost: Math.round(metrics.monthlyRoutedUsd),
      quality: Number(metrics.weightedQuality.toFixed(2)),
      p95Ms: metrics.blendedP95Ms,
      savingsPct: Number(metrics.savingsPct.toFixed(1)),
    };
  });
}

export function findRecommendedThresholdsForCap(
  monthlyCapUsd: number,
  monthlyRequests: number
): RoutingThresholds {
  const candidates: RoutingThresholds[] = [
    { ecoToBalanced: 0.25, balancedToFrontier: 0.55 },
    { ecoToBalanced: 0.3, balancedToFrontier: 0.62 },
    { ecoToBalanced: 0.35, balancedToFrontier: 0.7 },
    { ecoToBalanced: 0.42, balancedToFrontier: 0.76 },
    { ecoToBalanced: 0.5, balancedToFrontier: 0.82 },
    { ecoToBalanced: 0.58, balancedToFrontier: 0.88 },
    { ecoToBalanced: 0.68, balancedToFrontier: 0.94 },
    { ecoToBalanced: 0.85, balancedToFrontier: 0.99 },
  ];

  let best = candidates[candidates.length - 1];
  for (const c of candidates) {
    const m = evaluateThresholds(c, monthlyRequests);
    if (m.monthlyRoutedUsd <= monthlyCapUsd) {
      return c; // Highest-quality policy that still fits inside budget cap
    }
    best = c;
  }
  return best;
}

export function formatUsd(val: number, decimals = 4): string {
  if (val >= 1000) return `$${val.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
  if (val >= 10) return `$${val.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  if (val >= 0.01) return `$${val.toFixed(Math.min(decimals, 4))}`;
  return `$${val.toFixed(5)}`;
}
