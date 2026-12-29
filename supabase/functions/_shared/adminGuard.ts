import { createClient } from "npm:@supabase/supabase-js@2";

// Authenticate before constructing a privileged client. Role comes from the
// server-owned role table, never the request body or editable user metadata.
export async function authorizeMaintenance(req: Request, headers: HeadersInit, qa = false) {
  const deny = (status: number) => Response.json({ error: 'Access denied' }, { status, headers });
  if (req.method !== 'POST') return deny(405);
  if (qa && Deno.env.get('ENABLE_QA_SEEDING') !== 'true') return deny(403);
  const token = req.headers.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return deny(401);
  try {
    const url = Deno.env.get('SUPABASE_URL')!;
    const auth = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!);
    const { data, error } = await auth.auth.getUser(token);
    if (error || !data.user) return deny(401);
    const service = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
    const { data: roles, error: roleError } = await service.from('user_roles')
      .select('role').eq('user_id', data.user.id);
    const allowed = !roleError && !!roles?.some(r =>
      r.role === 'super_admin' || (!qa && r.role === 'admin'));
    console.info(JSON.stringify({ action: new URL(req.url).pathname, actor: data.user.id, allowed }));
    return allowed ? null : deny(403);
  } catch {
    return deny(503);
  }
}
