"use strict";

function getSupabaseConfig() {
  const rawUrl = process.env.SUPABASE_URL;
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!rawUrl || !supabasePublishableKey) throw new Error("Supabase environment is not configured");
  let parsed;
  try { parsed = new URL(rawUrl); } catch { throw new Error("Invalid Supabase URL"); }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.pathname !== "/" || parsed.search || parsed.hash) throw new Error("Invalid Supabase URL");
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(supabasePublishableKey)) throw new Error("A Supabase publishable key is required");
  return Object.freeze({ supabaseUrl: parsed.origin, supabasePublishableKey });
}
module.exports = { getSupabaseConfig };
