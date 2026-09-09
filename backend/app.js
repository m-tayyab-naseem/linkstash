import express from "express";
import cors from "cors";
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import bookmarksRouter from "./routes/bookmarks.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();

// Unauthenticated client used only for connectivity checks (no user token needed).
const healthCheckClient = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_PUBLISHABLE_KEY
);

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.send("Linkstash API is running"));

app.get("/health", async (req, res) => {
  try {
    const { error } = await healthCheckClient
      .from("bookmarks")
      .select("id", { head: true, count: "exact" });

    if (error) throw error;
    res.json({ status: "ok", db: "connected", uptime: process.uptime() });
  } catch (err) {
    res.status(503).json({ status: "error", db: "disconnected" });
  }
});

// requireAuth guards every /api/bookmarks route in one line.
app.use("/api/bookmarks", requireAuth, bookmarksRouter);

export default app;
