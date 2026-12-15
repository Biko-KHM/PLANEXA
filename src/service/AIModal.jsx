import axios from "axios";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODELS = [
  import.meta.env.VITE_GROQ_MODEL?.trim(),
  "openai/gpt-oss-120b",
  "openai/gpt-oss-20b",
  "qwen/qwen3.8-27b",
].filter(
  (model, index, arr) =>
    Boolean(model) && model !== "''" && arr.indexOf(model) === index
);

const getGroqApiKey = () => {
  const key = import.meta.env.VITE_GROQ_API_KEY?.trim();
  if (!key || key === "''") return "";
  return key;
};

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

export const parseTripJson = (rawText) => {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty response from Groq AI.");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
};

export const generateTripPlan = async (prompt) => {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error(
      "Missing VITE_GROQ_API_KEY in .env. Add your Groq API key and try again."
    );
  }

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
            { role: "user", content: prompt },
          ],
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
        }
      );

      const content = response?.data?.choices?.[0]?.message?.content;
      if (content) return content;
    } catch (err) {
      lastError = err;
      const status = err?.response?.status;
      if (status !== 404 && status !== 429) {
        throw err;
      }
    }
  }

  throw lastError || new Error("Groq returned an empty completion.");
};

// Compatibility wrapper matching the previous chatSession.sendMessage API
export const chatSession = {
  sendMessage: async (prompt) => {
    const content = await generateTripPlan(prompt);
    return {
      response: {
        text: () => content,
      },
    };
  },
};
