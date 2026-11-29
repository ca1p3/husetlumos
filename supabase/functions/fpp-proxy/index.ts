const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Only read-only FPP endpoints may be proxied.
const ALLOWED = [/^fppd\/status$/, /^schedule$/, /^playlist\/[^/]+$/];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { path } = await req.json();
    if (typeof path !== "string" || !ALLOWED.some((r) => r.test(path))) {
      return new Response(JSON.stringify({ error: "Not allowed" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }
    const safe = path.split("/").map(encodeURIComponent).join("/");
    const res = await fetch(`https://fpp.rodbettan.org/api/${safe}`);
    const body = await res.text();
    return new Response(body, { status: res.status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  } catch (_e) {
    return new Response(JSON.stringify({ error: "Upstream failed" }), { status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
