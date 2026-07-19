import type { VercelRequest, VercelResponse } from "@vercel/node";
import { generatePlan } from "../lib/generatePlan";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { destination, budgetMin, budgetMax } = req.body ?? {};
    const result = await generatePlan({ destination, budgetMin, budgetMax });
    return res.status(result.status).json(result.body);
  } catch (error: any) {
    console.error("[v0] Gemini scouter serverless error:", error);
    return res
      .status(500)
      .json({ error: error?.message || "Failed to generate custom travel plan. Please try again." });
  }
}
