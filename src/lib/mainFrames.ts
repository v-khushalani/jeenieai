import mainOptional from './mainOptional.json';
// SHA-256 of the ordered base64 image payloads, joined without delimiters.
export const frameDigests: Readonly<Record<string,string>> = {
  'a0050b31994983959df2becae01de84c60429201c7001c8a348f52b9108d6a14': '625fb391dd3b4e429faea97c2e65516a88107c16d92aa345e31b8470c3dc629c',
  'a8f55943829c4d40d4718ce90b1211d73734f57c7cc82dbda7e2fb33f2506d56': '626913f700d60330f1926ba2ad0b5f0e61d6041b840b986f4c77dc874be03c18',
  ...Object.fromEntries(mainOptional.map(p=>[p.hash,p.digest])),
};

export async function unpackMainFrames(payload:unknown, expected:string, size:25|30=25) {
  if (!Array.isArray(payload) || payload.length !== 3*(80+size) ||
      !payload.every(v=>typeof v==='string' && (v.startsWith('/9j/') || v.startsWith('iVBORw0KGgo')))) {
    throw Error('Missing JEE Main image');
  }
  const bytes=new TextEncoder().encode(payload.join(''));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if(actual!==expected) throw Error('JEE Main media changed');
  let start=0;
  return Array.from({length:3*size},(_,i)=>{
    const count=i%size<20 ? 5 : 1;
    const result=payload.slice(start,start+count).map(raw=>'data:image/'+(raw.startsWith('/9j/')?'jpeg':'png')+';base64,'+raw);
    start+=count;
    return result;
  });
}

// Each question has a little-endian fragment count followed by length-prefixed WebPs.
export async function archiveFrames(payload:unknown, hash:string, count:number) {
  if(typeof payload!=='string')throw Error('Missing paper');
  const raw=atob(payload);
  const bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==hash)
    throw Error('Paper digest mismatch');
  const view=new DataView(bytes.buffer);
  let offset=0;
  function next(){
    const n=view.getUint32(offset,true);
    offset+=4;
    if(!n || n>bytes.length-offset)throw Error('Incomplete question');
    return n;
  }
  const rows=Array.from({length:count},()=>{
    const parts=next();
    if(parts>20)throw Error('Invalid question');
    return Array.from({length:parts},()=>{
      const len=next();
      const part=raw.slice(offset,offset+len);
      offset+=len;
      if(!part.startsWith('RIFF')||part.slice(8,12)!=='WEBP')throw Error('Invalid image');
      return 'data:image/webp;base64,'+btoa(part);
    });
  });
  if(offset!==bytes.length)throw Error('Unexpected question count');
  return rows;
}
