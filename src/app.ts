import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";
import { logger } from "hono/logger";

// --- Route Imports ---
import authRoutes from "./routes/auth";
import sendRoutes from "./routes/send";
import configRoutes from "./routes/config";
import dashboardRoutes from "./routes/dashboard";
import reportRoutes from "./routes/report"; // ✅ Line 1: Ye Import Add karein

const app = new Hono();

// Middleware
app.use("*", logger());
app.use("*", cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// Routes
app.route("/auth", authRoutes);
app.route("/send", sendRoutes);
app.route("/config", configRoutes);
app.route("/dashboard", dashboardRoutes);
app.route("/reports", reportRoutes); // ✅ Line 2: Ye Route Add karein

// Server Start
console.log("🚀 Server starting on http://localhost:3000");

serve({
  fetch: app.fetch,
  port: 3000
});

export default app;