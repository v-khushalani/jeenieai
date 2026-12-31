// Generate SQL for a fresh database after migrations. Run only as an operator.
// node scripts/restore-main-images.mjs > /tmp/frames.sql
// psql -v ON_ERROR_STOP=1 -f /tmp/frames.sql
import {createHash} from 'node:crypto';
const sources=[['a0050b31994983959df2becae01de84c60429201c7001c8a348f52b9108d6a14','625fb391dd3b4e429faea97c2e65516a88107c16d92aa345e31b8470c3dc629c'],['a8f55943829c4d40d4718ce90b1211d73734f57c7cc82dbda7e2fb33f2506d56','626913f700d60330f1926ba2ad0b5f0e61d6041b840b986f4c77dc874be03c18']];
for(const [i,[sha,digest]] of sources.entries()){
const url=process.env.SUPABASE_URL;
const key=process.env.SUPABASE_ANON_KEY;
if(!url || !key)throw Error('Provide SUPABASE_URL and SUPABASE_ANON_KEY');
const r=await fetch(new URL('/functions/v1/jee-public-pdf-metadata',url),{
  method:'POST',headers:{apikey:key,Authorization:'Bearer '+key,'Content-Type':'application/json'},
  body:JSON.stringify({i}),redirect:'error',signal:AbortSignal.timeout(45000)
});
if(!r.ok)throw Error('Source unavailable');
const data=await r.json();
if(data.sha!==sha || data.frames?.length!==315 ||
  !data.frames.every(s=>typeof s==='string' && /^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s)) ||
  createHash('sha256').update(data.frames.join('')).digest('hex')!==digest)
  throw Error('Incorrect source or image order');
console.log('begin;');
for(const [i,s] of data.frames.entries())
  console.log("insert into jeenie_private.main_images(paper,frame,jpeg) values ('"+sha+"',"+(i+1)+",decode('"+s+"','base64')) on conflict do nothing;");
console.log("do $$ begin if (select encode(extensions.digest(string_agg(replace(encode(jpeg,'base64'),chr(10),''),'' order by frame),'sha256'),'hex') from jeenie_private.main_images where paper='"+sha+"') is distinct from '"+digest+"' then raise exception 'Image validation failed'; end if; end $$;");
console.log("update jeenie_private.main_sources set reviewed=true where sha256='"+sha+"'; commit;");
}
