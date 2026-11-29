import { supabase } from "@/integrations/supabase/client";

/** Fetch a read-only FPP API path (e.g. "fppd/status") via the backend proxy, since the FPP server sends no CORS headers. */
export async function fppGet<T = unknown>(path: string): Promise<T> {
  const { data, error } = await supabase.functions.invoke("fpp-proxy", { body: { path } });
  if (error) throw error;
  return data as T;
}
