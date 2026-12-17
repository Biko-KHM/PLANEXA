import { Router } from "express";
import {
  fetchStaticMapImage,
  geocodePlace,
  hasMapboxConfigured,
  resolvePlacePhoto,
  searchPlaces,
} from "../services/placesService.js";

const router = Router();

router.get("/search", async (req, res, next) => {
  try {
    const query = req.query.q;
    const configured = hasMapboxConfigured();
    if (!query || String(query).trim().length < 2 || !configured) {
      return res.json({ features: [], configured });
    }

    const features = await searchPlaces(query);
    return res.json({ features, configured });
  } catch (err) {
    return next(err);
  }
});

router.get("/geocode", async (req, res, next) => {
  try {
    const query = req.query.q;
    const configured = hasMapboxConfigured();
    if (!query || !String(query).trim() || !configured) {
      return res.json({ location: null, configured });
    }

    const location = await geocodePlace(query);
    return res.json({ location, configured });
  } catch (err) {
    return next(err);
  }
});

router.get("/photo", async (req, res, next) => {
  try {
    const { q, lat, lng, kind } = req.query;
    const result = await resolvePlacePhoto({
      query: q,
      lat,
      lng,
      kind: kind === "hotel" ? "hotel" : "place",
    });
    return res.json(result);
  } catch (err) {
    return next(err);
  }
});

router.get("/static-map", async (req, res, next) => {
  try {
    const { lat, lng } = req.query;
    const mapAsset = await fetchStaticMapImage(lat, lng);
    if (!mapAsset) {
      return res.status(404).json({ ok: false, message: "Static map unavailable." });
    }

    res.setHeader("Content-Type", mapAsset.contentType);
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(mapAsset.buffer);
  } catch (err) {
    return next(err);
  }
});

export default router;
