import { Router } from "express";
import { env } from "../config/env.js";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "planexa-backend",
    status: "healthy",
    timestamp: new Date().toISOString(),
    integrations: {
      groq: Boolean(env.groqApiKey),
      mapbox: Boolean(env.mapboxToken),
    },
  });
});

export default router;
