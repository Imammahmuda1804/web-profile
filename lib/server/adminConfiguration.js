import "server-only";

import { isAdminConfigured } from "@/lib/adminAuth";

export function supabaseServerKey() {
  return process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export function isAdminLoginConfigured() {
  return isAdminConfigured() && Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && supabaseServerKey());
}
