// src/middleware/auth.ts
import { Context, Next } from "hono";
import { getCookie } from "hono/cookie";
import { userDatabase } from "../services/userDatabase";

export const authMiddleware = async (c: Context, next: Next) => {
  // Safe cookie retrieval
  const token = getCookie(c, "session_token");

  if (!token) {
    return c.json({ success: false, message: "Unauthorized" }, 401);
  }

  const user = userDatabase.validateSession(token);

  if (!user) {
    c.header("Set-Cookie", "session_token=; Path=/; Max-Age=0");
    return c.json({ success: false, message: "Session expired" }, 401);
  }

  c.set("user", user);
  await next();
};

export const requireAuth = (c: Context) => {
  const user = c.get("user");
  if (!user) {
    throw new Error("Unauthorized - No user found in context");
  }
  return user;
};