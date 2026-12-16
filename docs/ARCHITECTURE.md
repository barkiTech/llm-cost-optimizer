# System Architecture - Meterline LLM Cost Optimizer

## Overview
Meterline is a web application that analyzes LLM API workloads and recommends lower-cost model routing, prompt caching, and batch processing configurations without sacrificing task quality.

## Core Design Principle: Probabilistic Extraction vs. Deterministic Math
1. **LLM Workload Extraction (`api/parse-workload.ts`):** Accepts plain-English descriptions of AI features and uses OpenRouter to extract structured JSON.
2. **Schema Guardrails (`src/lib/intakeSchema.ts`):** Extracted payloads pass through strict Zod validation with bounded token counts, request volumes, and spend caps.
3. **Deterministic Cost Engine (`src/lib/costEngine.ts`):** Computes baseline spend, alternative model spend, caching discounts, batch multipliers, and net monthly/annual savings using pure TypeScript arithmetic and `src/data/models.ts`.

## Data & Request Flow
* **Frontend:** React, TypeScript, and Vite single-page application.
* **Serverless API (`api/`):** `POST /api/parse-workload`, `POST /api/save-report`, `GET /report/:id` (`api/report-page.ts`), and `GET /api/og`.
* **Persistence:** PostgreSQL on Supabase (`public.reports`) with Row Level Security enabled; all reads and writes flow through serverless functions.
