/**
 * Production CORS helper for Supabase Edge Functions.
 * Set ALLOWED_ORIGINS to a comma-separated list (e.g. https://app.example.com,exp://127.0.0.1:8081).
 * Falls back to * when unset (local development).
 */

export function resolveCorsOrigin(req: Request): string {
  const configured = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  if (configured.length === 0) return '*';

  const origin = req.headers.get('Origin');
  if (origin && configured.includes(origin)) return origin;

  return configured[0];
}

export function corsHeaders(req: Request): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': resolveCorsOrigin(req),
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type, x-cron-secret, x-bootstrap-secret',
  };
}

export function jsonResponse(
  req: Request,
  body: Record<string, unknown>,
  status = 200
) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), 'Content-Type': 'application/json' },
  });
}

export function optionsResponse(req: Request) {
  return new Response('ok', { headers: corsHeaders(req) });
}
