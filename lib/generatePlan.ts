import { GoogleGenAI, Type } from "@google/genai";

export interface PlanRequest {
  destination?: string;
  budgetMin?: number;
  budgetMax?: number;
}

export interface PlanResult {
  status: number;
  body: unknown;
}

/**
 * Shared travel-plan generation logic used by both the local Express dev
 * server (server.ts) and the Vercel serverless function (api/plan.ts).
 */
export async function generatePlan(input: PlanRequest): Promise<PlanResult> {
  const { destination, budgetMin, budgetMax } = input;

  if (!destination) {
    return { status: 400, body: { error: "Destination is required" } };
  }

  if (!process.env.GEMINI_API_KEY) {
    return {
      status: 500,
      body: {
        error:
          "Gemini API key is missing. Please add GEMINI_API_KEY in your project environment variables.",
      },
    };
  }

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "vercel-build",
      },
    },
  });

  const prompt = `You are an expert travel assistant. Generate a high-quality travel profile for the destination: "${destination}".
Filter the stays to fall roughly within the budget range: ₹${budgetMin} to ₹${budgetMax} per night (expressed in Indian Rupees - INR).
Provide exactly 2 realistic, cozy virtual Airbnb-style properties (e.g. including elements of local charm, Guest Favorite or Superhost tags, cozy home layouts) and a specific 4-day itinerary highlighting key tourist places, scenic points, and local temples/cultural shrines where relevant.`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          destination_name: {
            type: Type.STRING,
            description:
              "Format the city and country name nicely (e.g. 'Paris, France', 'Varanasi, India', or 'Mohali, India').",
          },
          stays: {
            type: Type.ARRAY,
            description:
              "Exactly 2 customized Airbnb-style homestays or heritage apartments falling in the requested Indian Rupee budget.",
            items: {
              type: Type.OBJECT,
              properties: {
                name: {
                  type: Type.STRING,
                  description:
                    "Clear lodging name with an Airbnb vibe (e.g. 'Cozy Ganges Sanctuary (Superhost)' or 'Historic Jaigarh Villa (Guest Favorite)').",
                },
                price: {
                  type: Type.INTEGER,
                  description: "Nightly charge in Indian Rupees (INR).",
                },
                description: {
                  type: Type.STRING,
                  description:
                    "A detailed 2-sentence description of the stay, highlighting its home-like comfort, local heritage and unique style.",
                },
              },
              required: ["name", "price", "description"],
            },
          },
          itinerary: {
            type: Type.ARRAY,
            description: "Exactly 4 days representing the custom trip itinerary.",
            items: {
              type: Type.OBJECT,
              properties: {
                day: {
                  type: Type.STRING,
                  description: "Day label, e.g., 'Day 1', 'Day 2', 'Day 3', 'Day 4'.",
                },
                icon: {
                  type: Type.STRING,
                  description: "A single representative travel emoji.",
                },
                activity: {
                  type: Type.STRING,
                  description: "Brief description of activities planned for this day.",
                },
              },
              required: ["day", "icon", "activity"],
            },
          },
        },
        required: ["destination_name", "stays", "itinerary"],
      },
      temperature: 0.2,
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("No response text returned from Gemini API");
  }

  const parsedData = JSON.parse(responseText.trim());
  return { status: 200, body: parsedData };
}
