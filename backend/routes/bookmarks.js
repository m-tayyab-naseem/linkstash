import { Router } from "express";

const router = Router();

// GET /api/bookmarks → RLS silently limits this to the caller's rows
router.get("/", async (req, res) => {
  const { data, error } = await req.supabase
    .from("bookmarks")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

// POST /api/bookmarks
router.post("/", async (req, res) => {
  const { title, url, note } = req.body;

  if (!title || !url) {
    return res.status(400).json({ error: "title and url are required" });
  }

  const { data, error } = await req.supabase
    .from("bookmarks")
    .insert({ title, url, note, user_id: req.user.id })
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.status(201).json(data);
});

// DELETE /api/bookmarks/:id
// Deleting someone else's id simply deletes nothing — RLS won't match the row.
router.delete("/:id", async (req, res) => {
  const { error } = await req.supabase
    .from("bookmarks")
    .delete()
    .eq("id", req.params.id);

  if (error) return res.status(500).json({ error: error.message });
  res.status(204).end();
});

export default router;