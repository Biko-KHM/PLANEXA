import compression from "compression";
import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import healthRoutes from "./routes/healthRoutes.js";
import placeRoutes from "./routes/placeRoutes.js";
import tripRoutes from "./routes/tripRoutes.js";

const app = express();
app.disable("x-powered-by");

const DEV_LOCAL_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
];

function isAllowedOrigin(origin) {
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, "");

  if (env.frontendOrigins.includes(normalized)) {
    return true;
  }

  if (env.nodeEnv !== "production" && DEV_LOCAL_ORIGINS.includes(normalized)) {
    return true;
  }

  if (
    env.allowVercelPreviews &&
    /^https:\/\/[a-z0-9.-]+\.vercel\.app$/i.test(normalized)
  ) {
    return true;
  }

  return false;
}

app.use(compression());
app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["X-Cache", "X-Cache-Source"],
  })
);

app.use(express.json({ limit: "1mb" }));

app.get("/", (_req, res) => {
  res.json({
    ok: true,
    service: "planexa-backend",
    health: "/api/health",
  });
});

app.use("/api", healthRoutes);
app.use("/api/trips", tripRoutes);
app.use("/api/places", placeRoutes);

app.use("/api", (_req, res) => {
  res.status(404).json({ ok: false, message: "API route not found." });
});

app.use((err, _req, res, _next) => {
  const statusCode = Number(err?.statusCode || err?.status) || 500;
  const message = err?.message || "Internal server error.";
  res.status(statusCode).json({
    ok: false,
    message,
  });
});

app.listen(env.port, () => {
  console.log(`Planexa backend listening on port ${env.port}`);
});
