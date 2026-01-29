import { Hono } from "hono";
import { userDatabase } from "../services/userDatabase";
import { getCookie } from "hono/cookie";

const app = new Hono();

app.get("/", (c) => {
  // 1. Check Login
  const token = getCookie(c, "session_token");
  if (!token) return c.json({ success: false, message: "Login First" }, 401);
  
  const user = userDatabase.validateSession(token);
  if (!user) return c.json({ success: false, message: "Invalid Session" }, 401);

  // 2. Database se logs nikalo
  const logs = userDatabase.getUserLogs(user.id);

  return c.json({ success: true, reports: logs });
});

export default app;