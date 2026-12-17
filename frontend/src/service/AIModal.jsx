import { apiClient, hasApiBackend } from "./apiClient";

export const parseTripJson = (rawText) => {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Empty response from AI travel planner.");
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
};

export const generateTripPlan = async (prompt) => {
  if (!hasApiBackend()) {
    throw new Error(
      "Missing VITE_API_BASE_URL in frontend environment configuration."
    );
  }

  try {
    const response = await apiClient.post("/api/trips/generate", { prompt });
    const rawText = response?.data?.rawText;
    const tripData = response?.data?.tripData;

    if (typeof rawText === "string" && rawText.trim()) {
      return rawText;
    }
    if (tripData) {
      return JSON.stringify(tripData);
    }
    throw new Error("Backend returned an empty trip completion.");
  } catch (err) {
    const message =
      err?.response?.data?.message ||
      err?.message ||
      "Unable to generate trip itinerary.";
    throw new Error(message);
  }
};

// Compatibility wrapper matching chatSession.sendMessage API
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
