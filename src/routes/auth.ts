import { Hono } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie"; // ✅ Ye import zaroori hai
import { userDatabase } from "../services/userDatabase";

const app = new Hono();

// Register Route
app.post("/register", async (c) => {
  try {
    const { email, name, password } = await c.req.json();
    if (!email || !password) return c.json({ success: false, message: "Missing fields" }, 400);

    const userId = await userDatabase.createUser(email, name || "User", password);
    return c.json({ success: true, message: "User registered", userId });
  } catch (error: any) {
    return c.json({ success: false, message: error.message }, 400);
  }
});

// Login Route
app.post("/login", async (c) => {
  try {
    const { email, password } = await c.req.json();
    const user = await userDatabase.authenticateUser(email, password);
    
    if (!user) return c.json({ success: false, message: "Invalid credentials" }, 401);

    const token = await userDatabase.createSession(user.id);
    
    // ✅ Cookie Set karne ka naya tarika
    setCookie(c, "session_token", token, {
      path: "/",
      secure: false, 
      httpOnly: true,
      maxAge: 86400,
      sameSite: "Lax"
    });

    return c.json({ success: true, message: "Login successful", user: { name: user.name, email: user.email } });
  } catch (error: any) {
    return c.json({ success: false, message: error.message }, 500);
  }
});

// Logout Route
app.post("/logout", async (c) => {
  const token = getCookie(c, "session_token"); // ✅ Fixed: c.req.cookie hata diya
  if (token) {
    userDatabase.deleteSession(token);
  }
  deleteCookie(c, "session_token"); 
  return c.json({ success: true, message: "Logged out" });
});

// Check Auth Status
app.get("/me", async (c) => {
  const token = getCookie(c, "session_token"); // ✅ Fixed
  if (!token) return c.json({ authenticated: false }, 401);
  
  const user = userDatabase.validateSession(token);
  if (!user) return c.json({ authenticated: false }, 401);

  return c.json({ authenticated: true, user: { name: user.name, email: user.email } });
});

export default app;