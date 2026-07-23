import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();
const port = Number(process.env.PORT) || 8787;
const model = process.env.OPENAI_MODEL || "gpt-4.1-mini";
const apiKey = process.env.OPENAI_API_KEY || "";
const maxImageBytes = 6 * 1024 * 1024;
const requestWindowMs = 60 * 60 * 1000;
const maxRequestsPerWindow = 24;
const recentRequests = new Map();
const nutrientFields = [
  "calories", "protein", "carbs", "fat", "fiber", "sugar", "sodium", "potassium",
  "calcium", "iron", "zinc", "magnesium", "vitaminA", "bComplex", "vitaminC",
  "vitaminD", "vitaminE", "vitaminK"
];

const nutritionSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    name: { type: "string" },
    brand: { type: "string" },
    basis: { type: "string", enum: ["per_100g", "per_100ml", "per_serving"] },
    servingSize: { type: "number" },
    meal: { type: "string", enum: ["Breakfast", "Lunch", "Dinner", "Snacks", "Pre-workout", "Post-workout"] },
    calories: { type: "number" },
    protein: { type: "number" },
    carbs: { type: "number" },
    fat: { type: "number" },
    fiber: { type: "number" },
    sugar: { type: "number" },
    sodium: { type: "number" },
    potassium: { type: "number" },
    calcium: { type: "number" },
    iron: { type: "number" },
    zinc: { type: "number" },
    magnesium: { type: "number" },
    vitaminA: { type: "number" },
    bComplex: { type: "number" },
    vitaminC: { type: "number" },
    vitaminD: { type: "number" },
    vitaminE: { type: "number" },
    vitaminK: { type: "number" },
    confidence: { type: "number" },
    warnings: { type: "array", items: { type: "string" } }
  },
  required: [
    "name", "brand", "basis", "servingSize", "meal", ...nutrientFields,
    "confidence", "warnings"
  ]
};

app.use(cors({ origin: process.env.ALLOWED_ORIGIN || "*", methods: ["GET", "POST"] }));
app.use(express.json({ limit: "9mb" }));

function requestIp(req) {
  return String(req.headers["x-forwarded-for"] || req.ip || "unknown").split(",")[0].trim();
}

function rateLimit(req, res, next) {
  const now = Date.now();
  const ip = requestIp(req);
  const active = (recentRequests.get(ip) || []).filter(timestamp => now - timestamp < requestWindowMs);
  if (active.length >= maxRequestsPerWindow) {
    return res.status(429).json({ error: "Too many label scans. Please try again later." });
  }
  active.push(now);
  recentRequests.set(ip, active);
  return next();
}

function parseImageDataUrl(value) {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(String(value || "").trim());
  if (!match) return null;
  const base64 = match[2].replace(/\s/g, "");
  const bytes = Math.floor(base64.length * 0.75);
  if (!base64 || bytes > maxImageBytes) return null;
  return `data:${match[1]};base64,${base64}`;
}

function limitedText(value, fallback, maxLength = 120) {
  const text = String(value || "").trim().replace(/\s+/g, " ");
  return (text || fallback).slice(0, maxLength);
}

function safeNumber(value, upperBound = 100000) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) return 0;
  return Math.min(upperBound, Math.round(number * 100) / 100);
}

function extractOutputText(response) {
  if (typeof response?.output_text === "string" && response.output_text.trim()) return response.output_text;
  for (const output of response?.output || []) {
    for (const content of output?.content || []) {
      if (typeof content?.text === "string" && content.text.trim()) return content.text;
    }
  }
  return "";
}

function normalizeNutrition(raw) {
  const result = {
    name: limitedText(raw?.name, "Scanned food"),
    brand: limitedText(raw?.brand, "Label scan"),
    basis: ["per_100g", "per_100ml", "per_serving"].includes(raw?.basis) ? raw.basis : "per_100g",
    servingSize: Math.min(5000, Math.max(1, safeNumber(raw?.servingSize, 5000) || 100)),
    meal: ["Breakfast", "Lunch", "Dinner", "Snacks", "Pre-workout", "Post-workout"].includes(raw?.meal) ? raw.meal : "Snacks",
    confidence: Math.min(1, safeNumber(raw?.confidence, 1)),
    warnings: Array.isArray(raw?.warnings)
      ? raw.warnings.map(item => limitedText(item, "", 180)).filter(Boolean).slice(0, 8)
      : []
  };
  nutrientFields.forEach(field => {
    result[field] = safeNumber(raw?.[field]);
  });
  return result;
}

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "dng-health-scan", model, configured: Boolean(apiKey) });
});

app.post("/api/scan-nutrition", rateLimit, async (req, res) => {
  if (!apiKey) {
    return res.status(503).json({ error: "OPENAI_API_KEY is not configured on the server." });
  }

  const image = parseImageDataUrl(req.body?.image);
  if (!image) {
    return res.status(400).json({ error: "Send a JPG, PNG, or WebP image smaller than 6 MB." });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 50000);

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        store: false,
        input: [
          {
            role: "developer",
            content: [{
              type: "input_text",
              text: "Extract facts exactly as printed from a packaged-food nutrition label. Do not estimate missing values, do not infer consumption, and never invent a brand. Use 0 for an absent nutrient and add a warning. Convert label salt to sodium only when the label explicitly provides sodium. Use per_serving only when the nutrition table is actually per serving. Set servingSize to the printed serving weight or volume; when it is missing use 100 and warn. Pick the most likely meal only as a convenience."
            }]
          },
          {
            role: "user",
            content: [
              { type: "input_text", text: "Read this nutrition label and return the required structured nutrition record." },
              { type: "input_image", image_url: image, detail: "high" }
            ]
          }
        ],
        text: {
          format: {
            type: "json_schema",
            name: "nutrition_label",
            strict: true,
            schema: nutritionSchema
          }
        }
      })
    });

    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      const upstreamMessage = limitedText(payload?.error?.message, "OpenAI request failed.", 260);
      const status = response.status === 429 ? 429 : 502;
      return res.status(status).json({ error: upstreamMessage });
    }

    const outputText = extractOutputText(payload);
    if (!outputText) return res.status(502).json({ error: "The AI returned no nutrition data." });
    const nutrition = normalizeNutrition(JSON.parse(outputText));
    return res.json({ nutrition });
  } catch (error) {
    const message = error?.name === "AbortError"
      ? "The AI request timed out. Try a clearer, smaller label photo."
      : "Could not read the nutrition label. Try again with a clear photo.";
    return res.status(502).json({ error: message });
  } finally {
    clearTimeout(timeout);
  }
});

app.use((error, _req, res, _next) => {
  if (error?.type === "entity.too.large") {
    return res.status(413).json({ error: "Photo upload is too large. Use a closer photo of just the nutrition panel." });
  }
  return res.status(400).json({ error: "Invalid scan request." });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`DnG scan server running on http://localhost:${port}`);
  console.log(`Health check: http://localhost:${port}/health`);
  if (!apiKey) console.warn("OPENAI_API_KEY is missing. Copy .env.example to .env, then add a newly created key.");
});
