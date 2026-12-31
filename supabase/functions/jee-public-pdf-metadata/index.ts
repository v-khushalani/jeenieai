import {PDFDocument,PDFName,PDFRawStream,decodePDFRawStream,PDFArray} from "npm:pdf-lib@1.17.1";
Deno.serve(async req=>{try{
const idx=(await req.json()).i;
const url=["https://image-static.collegedunia.com/public/questions/jee-main/2026/1792410733_JEE-Main-2026-Paper-1-B-E-B-Tech-Jan-21-Shift-1-Official-Question-Paper-PDF.pdf","https://image-static.collegedunia.com/public/questions/jee-main/2020/1792410824_JEE-Main-2020-Paper-1-B-E-B-Tech-Sep-4-Shift-1-Official-Question-Paper-PDF.pdf"][idx];
if(!Number.isInteger(idx)||!url)return new Response(null,{status:404});
const r=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(25000)});
if(!r.ok||Number(r.headers.get('content-length'))>30000000)throw Error('status '+r.status);
const bytes=new Uint8Array(await r.arrayBuffer());
if(bytes.length>30000000 || new TextDecoder().decode(bytes.slice(0,5))!=='%PDF-')throw Error('format');
const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
if(sha!==['a0050b31994983959df2becae01de84c60429201c7001c8a348f52b9108d6a14','a8f55943829c4d40d4718ce90b1211d73734f57c7cc82dbda7e2fb33f2506d56'][idx])throw Error('digest');
const pdf=await PDFDocument.load(bytes,{updateMetadata:false});
const filter:Record<string,number>={};const frames:string[]=[];let counts:number[]=[],dims:string[]=[],lines:string[]=[];
for(const p of pdf.getPages()){
const xo=p.node.Resources()?.lookup(PDFName.of('XObject'));const c=p.node.Contents();let n=0;
for(const obj of c instanceof PDFArray?c.asArray():[c]){
const stream=pdf.context.lookup(obj);
if(!(stream instanceof PDFRawStream))continue;
const str=new TextDecoder('latin1').decode(decodePDFRawStream(stream).decode());
for(const m of str.matchAll(/\/([^\s/]+)\s+Do\b/g)){const im=xo?.lookup(PDFName.of(m[1]));if(im?.dict?.get(PDFName.of('Subtype'))?.toString()!='/Image')continue;const name=['Filter','ColorSpace','BitsPerComponent','SMask'].map(k=>im.dict.get(PDFName.of(k))?.toString()).join(',');filter[name]=(filter[name]||0)+1;if(idx===1&&!name.startsWith('/DCTDecode,'))return Response.json({format:name});if(!name.startsWith('/DCTDecode,'))throw Error('image format');const data=im.getContents();let raw='';for(let k=0;k<data.length;k+=16384)raw+=String.fromCharCode(...data.subarray(k,k+16384));frames.push(btoa(raw));n++;dims.push(im.dict.get(PDFName.of('Width'))+'x'+im.dict.get(PDFName.of('Height')))}
}
counts.push(n)}
if(idx===1){
if(frames.length!==630)throw Error('frame count '+frames.length);
let offset=0;const en:string[]=[];
for(let i=0;i<75;i++){const count=i%25>=20?1:5;en.push(...frames.slice(offset,offset+count));offset+=2*count}
return Response.json({sha,frames:en})}
return Response.json({sha,frames})
}catch(e){return Response.json({error:String(e).slice(0,140)})}})