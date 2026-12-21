# Product Requirements Document (PRD): AI FinOps & Model Routing Platform

**Document Owner:** Product Management (AI Infrastructure & FinOps)  
**Status:** v1.0 Shipped (MVP + Interactive Dashboard) · v2.0 Planned  
**Last Updated:** December 2026  
**Repository:** `ai-finops-model-router-`

---

## 1. Executive Summary

Enterprise AI teams routinely route **100% of production prompts** to Frontier-class LLMs (e.g., GPT-4o, Claude 3.7 Sonnet) regardless of task difficulty. In practice, **60%–75% of production traffic** consists of factual lookups, classification, extraction, formatting, or simple code snippets that Economy-tier models (e.g., Llama 3.1 8B) or Balanced-tier models (e.g., Llama 3.3 70B) solve at equivalent quality for a fraction of the cost and latency.

The **AI FinOps & Model Router** introduces a lightweight, sub-10ms ML complexity classifier (`TF-IDF + Logistic Regression`, Scikit-Learn) in front of a multi-provider LLM gateway (`FastAPI + LiteLLM`). It dynamically routes each prompt to the lowest-cost model tier capable of meeting quality SLAs, paired with a **Next.js FinOps & Governance Dashboard** featuring an interactive Live Prompt Router Playground, 30-prompt benchmark suite, and PM Budget & SLA controls.

---

## 2. The Unit-Economics Problem

### 2.1 Why "Always-Frontier" Breaks SaaS Margins
LLM inference is a variable COGS line item that scales linearly (or super-linearly with RAG context and agent loops) with user engagement. Assuming an average request of **500 input tokens + 250 output tokens**:

| Model Tier | Reference Model | Input ($ / 1M) | Output ($ / 1M) | Cost / Req | p50 / p95 Latency |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Economy** | `groq/llama-3.1-8b-instant` | $0.05 | $0.08 | **$0.000045** | 180 ms / 340 ms |
| **Balanced** | `groq/llama-3.3-70b-versatile` | $0.59 | $0.79 | **$0.000493** | 420 ms / 810 ms |
| **Frontier** | `frontier/claude-3.7-sonnet` | $3.00 | $15.00 | **$0.005250** | 1,150 ms / 2,380 ms |

*(Pricing reflects blended commercial API list benchmarks for illustrative FinOps modeling; exact live gateway costs vary by provider and prompt cache hits.)*

### 2.2 Cost Impact at Scale
At **1,000,000 requests/month**:
- **Always-Frontier baseline:** ~$5,250/mo per product workflow (scales to **$63,000/yr** per workflow; **$630,000+/yr** across 10 enterprise surfaces).
- **Dynamic 3-Tier Routing (55% Economy / 25% Balanced / 20% Frontier):**
  - Economy: `550,000 × $0.000045` = $24.75
  - Balanced: `250,000 × $0.000493` = $123.13
  - Frontier: `200,000 × $0.005250` = $1,050.00
  - **Total Routed Spend:** **~$1,197.88/mo** (**~77.2% gross inference savings**).

### 2.3 Secondary Impact: Latency & Reliability
Beyond unit cost, Frontier models frequently exhibit **2×–7× higher p95 latency** and tighter rate-limit ceilings (TPM/RPM). Offloading simple requests to Economy/Balanced models reduces blended p95 latency below **1,000 ms**, improving user-perceived responsiveness and reducing timeout retries.

---

## 3. Target User Personas

| Persona | Primary Goal | Key Pain Point | Dashboard Surface |
| :--- | :--- | :--- | :--- |
| **FinOps / VP of Finance** | Protect gross margin and keep monthly AI spend within budget caps | Unpredictable end-of-month LLM invoices with no visibility into cost per feature | PM Budget & SLA Governance Panel, Spend Projection vs. Cap |
| **AI Product Manager** | Balance answer quality, user-facing latency, and unit economics per feature | Engineering toggles require code deploys and lack clear cost-vs-quality trade-offs | Complexity Threshold Sliders, Quality vs. Cost Pareto Curve |
| **ML / Platform Engineer** | Deploy reliable low-overhead routing without adding tail latency | Heavy router LLMs double latency; fragile hard-coded regex rules drift over time | FastAPI `/route` endpoint, TF-IDF ML Classifier, Live Playground |
| **Engineering Manager / SRE** | Guarantee p95 latency SLAs and graceful fallback during provider outages | Frontier rate limits cascade into user-facing 429/504 errors | Tier Latency Telemetry, 30-Prompt Benchmark Suite |

---

## 4. Product Scope & Functional Requirements

### 4.1 Backend Routing Engine (Python, FastAPI, Scikit-Learn)
1. **Complexity Classifier (`app/classifier.py`)**:
   - Pipeline: `TfidfVectorizer(lowercase=True, stop_words='english')` → `LogisticRegression()`.
   - Trained via `scripts/train_and_test.py` on curated prompt corpus (`data/training_data.py`), persisted to `app/model.joblib`.
   - Outputs binary routing label (`easy` / `hard`) and calibrated probability `complexity_score` (`0.0000` to `1.0000`).
2. **Gateway API (`app/main.py` & `app/llm_client.py`)**:
   - `GET /health`: Service health & readiness probe.
   - `POST /route`: Accepts `{ "prompt": string }`, classifies prompt complexity, dispatches to LiteLLM provider pool, logs telemetry to SQLite (`router_logs.db`), and returns routing metadata + LLM response.
3. **Observability Store (`app/database.py`)**:
   - Persists timestamp, prompt, routing decision, complexity score, model used, latency (seconds), and cost (USD).

### 4.2 FinOps & Model Routing Dashboard (`frontend/` — Next.js)
1. **Automatic Demo Mode Fallback**:
   - Probes `NEXT_PUBLIC_API_URL` (default `http://localhost:8000/health`) on load.
   - If unreachable (e.g., hosted on Vercel without a live Python/LLM backend), automatically activates an in-browser deterministic ML simulation engine so every interactive workflow functions seamlessly with zero setup.
   - Displays live connection status pill with manual Demo/Live toggle.
2. **Live Prompt Router Playground**:
   - Test arbitrary custom prompts or click curated preset chips (Factual, Creative/Ambiguous, System Design, Code Debugging).
   - Run a **30-prompt benchmark batch** across Easy, Balanced, and Frontier prompt categories.
   - Per-request breakdown: Complexity Score gauge, selected tier (`Economy` / `Balanced` / `Frontier`), p50/p95 latency, exact dollar cost vs. Always-Frontier baseline, and net dollar savings (`$` and `%`).
   - Searchable, tier-filterable request audit log.
3. **PM Budget & SLA Governance Panel**:
   - Configurable **Monthly Budget Cap** (`$500`–`$50,000`) and **Monthly Request Volume** (`10k`–`1M`).
   - Live **Complexity Threshold Sliders** (`Economy → Balanced` and `Balanced → Frontier`) that dynamically re-route the benchmark dataset and recalculate spend, latency, and quality index in real time.
   - **Budget Guardrails**: Visual warning/breach state when projected spend exceeds the configured cap, with one-click recommended threshold optimization.
   - Interactive **Cost vs. Quality Pareto Chart**, **Tier Distribution Chart**, and **Monthly Spend vs. Always-Frontier Comparison**.

---

## 5. Routing Trade-Offs & Design Decisions

| Decision | Chosen Approach (v1.0) | Alternative Considered | Rationale |
| :--- | :--- | :--- | :--- |
| **Classifier Architecture** | TF-IDF + Logistic Regression (`< 5 ms` CPU) | Embedding-based / Small LLM Judge | Zero external API call for routing; deterministic, interpretable, and zero marginal routing cost |
| **Default Thresholds** | `0.35` (Eco→Bal), `0.70` (Bal→Front) | Single binary threshold (`0.50`) | A 3-tier band isolates ambiguous prompts (creative writing, moderate SQL/code) in Balanced instead of over-spending on Frontier or under-serving on Economy |
| **Frontend Fallback** | Auto-detect FastAPI → in-browser Demo Mode | Hard failure when API is down | Enables instant executive demos and zero-infra Vercel deployments while preserving full live API compatibility |
| **Data Persistence** | SQLite (`router_logs.db`) for local MVP | PostgreSQL + ClickHouse | Keeps local setup zero-dependency; cleanly abstracted in `app/database.py` for v2 warehouse migration |

### Known Trade-Offs & Risks
- **Lexical Generalization Limit:** Bag-of-words TF-IDF struggles with short prompts that hide deep semantic difficulty (e.g., `"Write a sonnet about a robot"` or subtle math riddles). Mitigated in v2 via dense embeddings + heuristic length/AST signals.
- **Cold-Start Bias in Small Training Corpus:** `data/training_data.py` is intentionally compact for fast local training; production deployments should expand to ≥2,000 labeled production prompts with stratified cross-validation.
- **Confidence Calibration:** Logistic Regression probabilities require periodic temperature scaling as prompt distributions drift.

---

## 6. Key Performance Indicators (KPIs)

| Category | Metric | Target (v1.0 Production Pilot) | Guardrail / Alert |
| :--- | :--- | :--- | :--- |
| **Unit Economics** | Net Inference Cost Reduction vs. Always-Frontier | **≥ 60% – 75%** | < 45% triggers threshold review |
| **Unit Economics** | Cost per 1,000 Requests (Blended) | **≤ $1.50 / 1k req** | > Monthly Budget Cap ÷ Volume |
| **Quality / Accuracy** | Weighted Quality Retention (vs. Frontier = 100%) | **≥ 93.0%** | < 90.0% auto-tightens thresholds |
| **Quality / Accuracy** | False-Easy Rate (Hard prompt routed to Economy) | **≤ 5.0%** | > 8.0% triggers human-eval audit |
| **Latency & SLA** | Router Classification Overhead (p99) | **≤ 15 ms** | > 50 ms |
| **Latency & SLA** | Blended End-to-End p95 Latency | **≤ 1,500 ms** | > 2,200 ms |
| **Reliability** | Routing Decision Availability | **≥ 99.9%** | Fallback to Balanced tier on error |

---

## 7. v2.0 Roadmap

### Phase 1 — Semantic Routing & Quality Feedback Loop (Q1)
- **Embedding-Based Router:** Upgrade from TF-IDF to lightweight quantized embeddings (`bge-small-en-v1.5` / `all-MiniLM-L6-v2`) combined with prompt metadata (token count, code block density, JSON schema flag).
- **Automated Quality Judge:** Asynchronous shadow-evaluation of 2%–5% of Economy/Balanced traffic against Frontier using LLM-as-a-Judge to continuously measure False-Easy rate.
- **Active Learning Pipeline:** Automatically flag disputed prompts for retraining.

### Phase 2 — Enterprise FinOps & Governance (Q2)
- **Multi-Tenant Cost Allocation:** Tag routing logs by `team_id`, `feature_id`, `customer_tier`, and `environment`.
- **Hard Budget Enforcement Modes:** Support `alert_only`, `soft_downgrade` (shift `tLow`/`tHigh` dynamically), and `strict_cap` (block Frontier tier on budget exhaustion).
- **Exact Provider Billing Sync:** Reconcile estimated token costs against actual OpenAI, Anthropic, and Groq usage invoices.

### Phase 3 — Resilient Gateway & Scale (Q3)
- **Semantic Caching (Redis):** Serve near-duplicate prompts directly from cache at ~0 ms and $0 cost.
- **Multi-Provider Failover & Circuit Breakers:** Automatic cross-provider routing (e.g., Groq → OpenAI → Anthropic) on 429/5xx spikes.
- **PostgreSQL + ClickHouse Telemetry + OpenTelemetry Tracing:** Replace local SQLite for high-throughput enterprise deployments.
- **Adaptive Bandit / RL Router:** Continuously optimize routing policy per task domain using live user thumbs-up/down and retry signals.
