import { createClient } from "@supabase/supabase-js";
import "dotenv/config";

export async function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing authorization token" });
  }

  const token = authHeader.split(" ")[1];

  // A client scoped to THIS request's user. Passing the user's token in the
  // Authorization header is what makes Postgres apply RLS as that user.
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    { global: { headers: { Authorization: `Bearer ${token}` } } }
  );

  // Verify the token is real and unexpired. getUser() checks with the Auth
  // server, so a forged token fails here rather than reaching your database.
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }

  req.supabase = supabase; // RLS-scoped client for this user
  req.user = data.user;
  next();
}