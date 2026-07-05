import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { generatePlan } from "./lib/generatePlan";

dotenv.config({ path: ".env.local" });
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Local dev equivalent of the Vercel serverless function at /api/plan.
  app.post("/api/plan", async (req, res) => {
    try {
      const { destination, budgetMin, budgetMax } = req.body ?? {};
      const result = await generatePlan({ destination, budgetMin, budgetMax });
      res.status(result.status).json(result.body);
    } catch (error: any) {
      console.error("[v0] Gemini scouter server error:", error);
      res
        .status(500)
        .json({ error: error?.message || "Failed to generate custom travel plan. Please try again." });
    }
  });

  // Vite middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
