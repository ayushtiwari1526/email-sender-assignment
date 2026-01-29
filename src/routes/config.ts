import { Hono } from "hono";
import { userDatabase } from "../services/userDatabase";
import { getCookie } from "hono/cookie";
import type { User } from "../types";

// Hono ko batana padta hai ki 'user' variable exist karta hai
type Variables = {
  user: User;
};

const app = new Hono<{ Variables: Variables }>();

// Middleware: Har request par user check karein
app.use("*", async (c, next) => {
  const token = getCookie(c, "session_token");
  
  // Agar token nahi hai to error
  if (!token) {
    return c.json({ success: false, message: "No session token" }, 401);
  }

  const user = userDatabase.validateSession(token);
  
  // Agar user invalid hai to error
  if (!user) {
    return c.json({ success: false, message: "Invalid session" }, 401);
  }

  // User ko context mein save karein taaki aage use kar sakein
  c.set("user", user);
  await next();
});

// GET: Saved Configs
app.get("/smtp", async (c) => {
  const user = c.get("user");
  const configs = userDatabase.getUserSMTPConfigs(user.id);
  return c.json({ success: true, userConfigs: configs });
});

// POST: Save New Config
app.post("/smtp", async (c) => {
  try {
    const user = c.get("user");
    const body = await c.req.json();
    
    // Database mein save karein
    const configId = await userDatabase.createSMTPConfig(user.id, {
      name: body.name,
      host: body.host,
      port: Number(body.port),
      secure: body.secure ? 1 : 0,
      user: body.user,
      pass: body.pass,
      from_email: body.from_email,
      from_name: body.from_name,
      is_default: body.is_default ? 1 : 0
    });

    return c.json({ success: true, message: "Saved successfully!", id: configId });
  } catch (error: any) {
    console.error("Config Save Error:", error);
    return c.json({ success: false, message: error.message }, 500);
  }
});

export default app;