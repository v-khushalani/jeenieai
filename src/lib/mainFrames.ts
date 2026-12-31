// SHA-256 of the ordered base64 JPEG payloads, joined without delimiters.
export const frameDigests: Readonly<Record<string,string>> = {
  'a0050b31994983959df2becae01de84c60429201c7001c8a348f52b9108d6a14': '625fb391dd3b4e429faea97c2e65516a88107c16d92aa345e31b8470c3dc629c',
  'a8f55943829c4d40d4718ce90b1211d73734f57c7cc82dbda7e2fb33f2506d56': '626913f700d60330f1926ba2ad0b5f0e61d6041b840b986f4c77dc874be03c18',
};

export async function unpackMainFrames(payload:unknown, expected:string) {
  if (!Array.isArray(payload) || payload.length !== 315 ||
      !payload.every(v=>typeof v==='string' && v.startsWith('/9j/'))) {
    throw Error('Missing JEE Main image');
  }
  const bytes=new TextEncoder().encode(payload.join(''));
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if(actual!==expected) throw Error('JEE Main media changed');
  let start=0;
  return Array.from({length:75},(_,i)=>{
    const count=i%25<20 ? 5 : 1;
    const result=payload.slice(start,start+count).map(raw=>'data:image/jpeg;base64,'+raw);
    start+=count;
    return result;
  });
}
