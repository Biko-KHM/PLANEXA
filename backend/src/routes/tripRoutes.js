import { Router } from "express";
import { generateTripPlan } from "../services/groqService.js";

const router = Router();

router.post("/generate", async (req, res, next) => {
  try {
    const { prompt, location, totalDays, traveler, budget } = req.body || {};

    if (!prompt && (!location || !totalDays || !traveler || !budget)) {
      return res.status(400).json({
        ok: false,
        message: "Provide either prompt or location, totalDays, traveler, and budget.",
      });
    }

    if (totalDays !== undefined) {
      const days = Number(totalDays);
      if (!Number.isFinite(days) || days < 1 || days > 10) {
        return res.status(400).json({
          ok: false,
          message: "totalDays must be between 1 and 10.",
        });
      }
    }

    const { value, cacheStatus, source } = await generateTripPlan({
      prompt,
      location,
      totalDays,
      traveler,
      budget,
    });

    res.setHeader("X-Cache", cacheStatus);
    res.setHeader("X-Cache-Source", source);

    return res.json({
      ok: true,
      ...value,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
