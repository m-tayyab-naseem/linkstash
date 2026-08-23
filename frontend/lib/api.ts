import { supabase } from "../lib/supabase";

export type Bookmark = {
  id: string;
  user_id: string;
  title: string;
  url: string;
  note: string | null;
  created_at: string;
};

export type NewBookmark = {
  title: string;
  url: string;
  note: string;
};

const BASE = process.env.NEXT_PUBLIC_API_URL;

// Reads the current session and builds the Authorization header.
// getSession() also transparently refreshes an expired access token.
async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Not signed in");
  return { Authorization: `Bearer ${token}` };
}

export async function getBookmarks(): Promise<Bookmark[]> {
  const res = await fetch(`${BASE}/api/bookmarks`, {
    cache: "no-store",
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to load bookmarks");
  return res.json();
}

export async function addBookmark(bookmark: NewBookmark): Promise<Bookmark> {
  const res = await fetch(`${BASE}/api/bookmarks`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(await authHeaders()) },
    body: JSON.stringify(bookmark),
  });
  if (!res.ok) throw new Error("Failed to add bookmark");
  return res.json();
}

export async function deleteBookmark(id: string): Promise<void> {
  const res = await fetch(`${BASE}/api/bookmarks/${id}`, {
    method: "DELETE",
    headers: await authHeaders(),
  });
  if (!res.ok) throw new Error("Failed to delete bookmark");
}