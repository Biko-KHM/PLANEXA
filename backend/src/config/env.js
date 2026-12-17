import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../../.env") });

function cleanEnvValue(value) {
  const trimmed = typeof value === "string" ? value.trim() : "";
  if (!trimmed || trimmed === "''" || trimmed === '""') return "";
  return trimmed;
}

function parseOrigins(raw) {
  return String(raw || "")
    .split(",")
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean);
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendOrigins: parseOrigins(process.env.FRONTEND_URL),
  allowVercelPreviews:
    String(process.env.ALLOW_VERCEL_PREVIEWS || "").toLowerCase() === "true",
  groqApiKey: cleanEnvValue(process.env.GROQ_API_KEY),
  groqModel: cleanEnvValue(process.env.GROQ_MODEL),
  mapboxToken: cleanEnvValue(process.env.MAPBOX_ACCESS_TOKEN),
  redisUrl: cleanEnvValue(process.env.REDIS_URL),
};
