export interface ImportContinuation {
  action: string;
  jobId: string;
  datasetKey: string;
  maxRows: number;
  offset: number;
  expires: number;
}

function payload(body: ImportContinuation): string {
  return JSON.stringify(['jeenie-hf-continuation-v1', body.action, body.jobId, body.datasetKey, body.maxRows, body.offset, body.expires]);
}

async function key(secret: string) {
  return crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
}

export async function signContinuation(body: ImportContinuation, secret: string): Promise<string> {
  if (!secret) throw new Error('Missing server signing key');
  const signature = await crypto.subtle.sign('HMAC', await key(secret), new TextEncoder().encode(payload(body)));
  return Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, '0')).join('');
}

export async function verifyContinuation(body: ImportContinuation, signature: string, secret: string, now = Date.now()): Promise<boolean> {
  if (!secret || body.action !== 'continue' || !/^[0-9a-f]{64}$/.test(signature)) return false;
  if (!Number.isFinite(body.expires) || body.expires < now || body.expires > now + 5 * 60_000) return false;
  if (!Number.isInteger(body.offset) || body.offset < 0 || !Number.isInteger(body.maxRows) || body.maxRows < 50 || body.maxRows > 50000) return false;
  const bytes = Uint8Array.from(signature.match(/../g)!, pair => parseInt(pair, 16));
  return crypto.subtle.verify('HMAC', await key(secret), bytes, new TextEncoder().encode(payload(body)));
}

/** Uses validated server identity and server-owned user_roles, never client claims. */
export async function authenticatedImportAdmin(client: any, authorization: string | null): Promise<string | null> {
  if (!authorization?.startsWith('Bearer ')) return null;
  const { data, error } = await client.auth.getUser(authorization.slice(7));
  if (error || !data?.user?.id) return null;
  const userId = data.user.id;
  const roles = await client.from('user_roles').select('role').eq('user_id', userId).in('role', ['admin', 'super_admin']);
  return !roles.error && roles.data?.length ? userId : null;
}