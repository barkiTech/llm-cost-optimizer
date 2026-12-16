import { validateIntakeOutput } from '../src/lib/intakeSchema.js';

interface ApiReq {
  method?: string;
  headers: Record<string, string | string[] | undefined>;
  body?: { prompt?: string };
  socket?: { remoteAddress?: string };
}

interface ApiRes {
  status: (code: number) => { json: (data: unknown) => void };
}

// Guardrail 1: Hard $5/day spend cap tracker
const DAILY_CAP_USD = 5.0;
let currentDay = new Date().toISOString().slice(0, 10);
let dailySpendUsd = 0;

// Guardrail 2: Per-IP rate limiting (max 10 requests per hour)
const RATE_LIMIT_MAX = 10;
const RATE_WINDOW_MS = 60 * 60 * 1000;
const ipRequests = new Map<string, { count: number; resetAt: number }>();

const SYSTEM_PROMPT = `You extract structured LLM API workload items from a user's plain-English description.
Return ONLY valid JSON matching this exact structure:
{
  "workloads": [
    {
      "name": "short descriptive name",
      "currentModelId": one of ["openai-flagship","openai-mid","openai-small","anthropic-flagship","anthropic-mid","anthropic-small","google-flagship","google-mid","google-small","mistral-flagship","mistral-mid","mistral-small","deepseek-flagship","deepseek-mid","deepseek-small","groq-flagship","groq-mid","groq-small"],
      "monthlyRequests": positive integer,
      "avgInputTokens": positive integer,
      "avgOutputTokens": positive integer,
      "taskType": one of ["chat","classification","summarisation","code","rag","agentic"],
      "qualityRequirement": one of ["must_stay_frontier","good_enough","cheapest_that_works"],
      "repeatedPrefixShare": number between 0 and 0.95,
      "asyncShare": number between 0 and 1,
      "inferredFields": array of field names whose values you had to estimate because the user did not explicitly state them (e.g. ["avgInputTokens","avgOutputTokens","repeatedPrefixShare","asyncShare","qualityRequirement"])
    }
  ]
}
Rules:
- Map "GPT-4" or "OpenAI flagship" to "openai-flagship", "GPT-4o-mini" to "openai-mid", "Claude Sonnet" to "anthropic-mid", "Claude Opus" to "anthropic-flagship", "Gemini Pro" to "google-flagship", "Gemini Flash" to "google-mid".
- If token counts are missing, estimate realistic defaults (e.g. 800 input / 300 output for chat, 400 input / 50 output for classification) and include "avgInputTokens" and "avgOutputTokens" in "inferredFields".
- If "long system prompt" or "shared context" is mentioned, set repeatedPrefixShare around 0.6 and mark "repeatedPrefixShare" in "inferredFields".
- If "nightly" or "batch" or "offline" is mentioned, set asyncShare to 1.0.`;

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const today = new Date().toISOString().slice(0, 10);
  if (today !== currentDay) {
    currentDay = today;
    dailySpendUsd = 0;
  }

  if (dailySpendUsd >= DAILY_CAP_USD) {
    return res.status(503).json({
      error: 'Daily AI intake budget ($5.00) reached. Please enter your workload manually below.',
    });
  }

  const forwarded = req.headers['x-forwarded-for'];
  const ip = Array.isArray(forwarded)
    ? forwarded[0]
    : forwarded?.split(',')[0]?.trim() || req.socket?.remoteAddress || 'unknown';

  const now = Date.now();
  const record = ipRequests.get(ip);
  if (record && now < record.resetAt) {
    if (record.count >= RATE_LIMIT_MAX) {
      return res.status(429).json({
        error: 'Too many AI requests from your IP. Please use the manual form below or try again in an hour.',
      });
    }
    record.count += 1;
  } else {
    ipRequests.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
  }

  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt || prompt.length > 1500) {
    return res.status(400).json({
      error: 'Please enter a workload description between 1 and 1,500 characters.',
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'AI intake is currently disabled (no API key configured). Please use the manual form below.',
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    const cleanKey = apiKey.trim();

    let response: Response;

    if (cleanKey.startsWith('sk-or-')) {
      response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cleanKey}`,
          'HTTP-Referer': 'https://llm-cost-optimizer-xi.vercel.app',
          'X-Title': 'LLM Cost Optimizer',
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: 'openrouter/free',
          temperature: 0.1,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
        }),
      });
    } else if (cleanKey.startsWith('gsk_')) {
      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cleanKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          response_format: { type: 'json_object' },
          temperature: 0.1,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: prompt },
          ],
        }),
      });
    } else {
      const payload = JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: 'application/json',
          temperature: 0.1,
        },
      });

      const endpoint = cleanKey.startsWith('AQ.')
        ? `https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`
        : `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`;

      response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: payload,
      });
    }

    clearTimeout(timeout);

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      console.error('Upstream AI error:', response.status, errBody);
      return res.status(502).json({
        error: `AI service returned an error (${response.status}). Please use the manual form below.`,
      });
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      choices?: Array<{ message?: { content?: string } }>;
    };
    const rawText =
      data?.choices?.[0]?.message?.content ??
      data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return res.status(502).json({
        error: 'Empty response from AI. Please use the manual form below.',
      });
    }

    dailySpendUsd += 0.002;

    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    const parsedJson = JSON.parse(cleanedJson);
    const validated = validateIntakeOutput(parsedJson);

    if (!validated.success) {
      return res.status(422).json({ error: validated.error });
    }

    return res.status(200).json({ workloads: validated.data.workloads });
  } catch {
    return res.status(500).json({
      error: 'AI intake timed out or failed to parse. Falling back to manual form below.',
    });
  }
}