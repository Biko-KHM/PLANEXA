import crypto from "crypto";
import axios from "axios";
import { env } from "../config/env.js";
import { withCache } from "./cacheService.js";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const TRIP_CACHE_TTL_SECONDS = 60 * 60 * 24;

const GROQ_MODELS = [
  env.groqModel,
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
].filter(
  (model, index, arr) => Boolean(model) && arr.indexOf(model) === index
);

const SYSTEM_PROMPT = `You are an expert AI travel planner. Always return a single valid JSON object and nothing else (no markdown fences, no commentary).
Follow this exact JSON schema:
{
  "hotels": [
    {
      "hotelName": "string",
      "hotelAddress": "string",
      "price": "string (e.g. $80-$140 per night)",
      "hotelImageUrl": "string",
      "geoCoordinates": "lat, lng",
      "rating": "string (e.g. 4.3 stars)",
      "description": "string"
    }
  ],
  "itinerary": [
    {
      "day": "Day 1",
      "plan": [
        {
          "time": "9:00 AM - 12:00 PM",
          "placeName": "string",
          "placeDetails": "string",
          "placeImageUrl": "string",
          "geoCoordinates": "lat, lng",
          "ticketPricing": "string",
          "timeToTravel": "string"
        }
      ]
    }
  ]
}
Include 3 to 4 realistic hotels matching the requested budget, and generate one itinerary entry per requested day ("Day 1", "Day 2", etc.) with 3 to 5 activities per day and realistic latitude/longitude coordinates in "geoCoordinates".`;

export function parseTripJson(rawText) {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty response from AI planner.");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

export function buildTripPrompt({ location, totalDays, traveler, budget }) {
  return `Generate Travel Plan for Location : ${location}, for ${totalDays} Days for ${traveler} with a ${budget} budget, give me Hotels options list with HotelName, Hotel address, Price, hotel image url, geo coordinates, rating, descriptions and suggest itinerary with placeName, Place Details, Place Image Url, Geo Coordinates, Place address, ticket Pricing, Time travel each of the location for ${totalDays} days with each day plan with best time to visit in JSON format.`;
}

function buildTripCacheKey(promptText) {
  const normalized = promptText.trim().replace(/\s+/g, " ").toLowerCase();
  const digest = crypto.createHash("sha256").update(normalized).digest("hex");
  return `trip:v1:${digest}`;
}

export async function generateTripPlan({
  prompt,
  location,
  totalDays,
  traveler,
  budget,
}) {
  if (!env.groqApiKey) {
    const error = new Error(
      "Missing GROQ_API_KEY in backend environment configuration."
    );
    error.statusCode = 500;
    throw error;
  }

  const resolvedPrompt =
    typeof prompt === "string" && prompt.trim()
      ? prompt.trim()
      : buildTripPrompt({ location, totalDays, traveler, budget });

  const cacheKey = buildTripCacheKey(resolvedPrompt);

  return withCache(
    cacheKey,
    TRIP_CACHE_TTL_SECONDS,
    async () => {
      let lastError;
      for (const model of GROQ_MODELS) {
        try {
          const response = await axios.post(
            GROQ_API_URL,
            {
              model,
              temperature: 0.7,
              max_tokens: 8192,
              response_format: { type: "json_object" },
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: resolvedPrompt },
              ],
            },
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${env.groqApiKey}`,
              },
              timeout: 45000,
            }
          );

          const content = response?.data?.choices?.[0]?.message?.content;
          if (content) {
            const tripData = parseTripJson(content);
            return {
              rawText: content,
              tripData,
              model,
            };
          }
        } catch (err) {
          lastError = err;
          const status = err?.response?.status;
          if (status !== 404 && status !== 429) {
            const message =
              err?.response?.data?.error?.message ||
              err?.message ||
              "Failed to generate itinerary.";
            const apiError = new Error(message);
            apiError.statusCode = status || 502;
            throw apiError;
          }
        }
      }

      const fallbackError = new Error(
        lastError?.response?.data?.error?.message ||
          lastError?.message ||
          "AI planner returned an empty response."
      );
      fallbackError.statusCode = lastError?.response?.status || 502;
      throw fallbackError;
    },
    { shouldCache: (val) => Boolean(val?.tripData) }
  );
}
