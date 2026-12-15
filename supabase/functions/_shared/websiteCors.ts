import { corsHeaders as sdkCorsHeaders } from 'npm:@supabase/supabase-js@2/cors';

const WEBSITE_ORIGINS = new Set([
  'https://www.jeenie.website', 'https://jeenie.website',
  'https://localhost', 'http://localhost', 'capacitor://localhost',
]);

/** Only JEEnie's website and native shell; authentication still runs in each handler. */
export function websiteCors(req: Request): Record<string, string> {
  const headers: Record<string, string> = {
    ...sdkCorsHeaders,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Vary': 'Origin',
  };
  delete headers['Access-Control-Allow-Origin'];
  const origin = req.headers.get('origin');
  if (origin && WEBSITE_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}