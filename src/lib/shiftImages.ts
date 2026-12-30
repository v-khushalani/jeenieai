import { getDocument, GlobalWorkerOptions, OPS, ImageKind } from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
GlobalWorkerOptions.workerSrc = worker;

type Raster = {
  width: number;
  height: number;
  bitmap?: ImageBitmap;
  data: Uint8Array;
  kind: number;
};
function encode(pic: Raster) {
  const { width: w, height: h, data } = pic;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  if (pic.bitmap) ctx.drawImage(pic.bitmap, 0, 0);
  else {
    const im = ctx.createImageData(w, h);
    if (pic.kind === ImageKind.RGBA_32BPP) im.data.set(data);
    else if (pic.kind === ImageKind.RGB_24BPP) {
      for (let i = 0; i < w * h; i++) {
        for (let j = 0; j < 3; j++) im.data[i * 4 + j] = data[i * 3 + j];
        im.data[i * 4 + 3] = 255;
      }
    } else if (pic.kind === ImageKind.GRAYSCALE_1BPP) {
      for (let i = 0; i < w * h; i++) {
        const byte =
          data[Math.floor(i / w) * Math.ceil(w / 8) + Math.floor((i % w) / 8)];
        im.data.fill(byte & (128 >> ((i % w) % 8)) ? 255 : 0, i * 4, i * 4 + 3);
        im.data[i * 4 + 3] = 255;
      }
    } else throw Error('Unsupported image');
    ctx.putImageData(im, 0, 0);
  }
  const pixels = ctx.getImageData(0, 0, w, h).data;
  if (
    !pixels.some(
      (v, i) => i % 4 !== 3 && v < 180 && pixels[i - (i % 4) + 3] > 100,
    )
  )
    throw Error('Blank image');
  return canvas.toDataURL('image/png');
}

// The archive is a transport format only. Never mount a document viewer.
export async function shiftImages(
  bytes: ArrayBuffer,
  hash: string,
  bilingual: boolean,
  progress?: (percent: number) => void,
) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  if (
    Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('') !== hash
  )
    throw Error('Source changed');
  const task = getDocument({
    data: new Uint8Array(bytes),
    isEvalSupported: false,
  });
  const frames: string[] = [];
  try {
    const doc = await task.promise;
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const ops = await page.getOperatorList();
      for (let j = 0; j < ops.fnArray.length; j++) {
        const op = ops.fnArray[j],
          arg = ops.argsArray[j]?.[0];
        if (op === OPS.paintImageXObject) {
          const objects = arg.startsWith('g_') ? page.commonObjs : page.objs;
          const pic = await new Promise<Raster>((resolve) =>
            objects.get(arg, resolve),
          );
          frames.push(encode(pic));
        } else if (op === OPS.paintInlineImageXObject) frames.push(encode(arg));
      }
      page.cleanup();
      progress?.(Math.round((i * 100) / doc.numPages));
    }
  } finally {
    await task.destroy();
  }
  if (frames.length !== (bilingual ? 630 : 315))
    throw Error('Incomplete shift ' + frames.length);
  let pos = 0;
  return Array.from({ length: 75 }, (_, index) => {
    const size = index % 25 < 20 ? 5 : 1;
    const images = frames.slice(pos, pos + size);
    pos += size * (bilingual ? 2 : 1);
    return images;
  });
}

// Official Advanced 2025 Paper 1 (English). Each rect ends at a table
// border before the printed key. Never show a full page as a fallback.
export async function advancedImages(bytes:ArrayBuffer, hash:string, boxes:number[][]) {
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  if(Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')!==hash)
    throw Error('Source changed');
  const task=getDocument({data:new Uint8Array(bytes),isEvalSupported:false});
  const out:string[][]=[];
  const canvas=document.createElement('canvas');
  try {
    const doc=await task.promise;
    if(doc.numPages!==31) throw Error('Unexpected paper');
    let last=-1;
    const cut=(x:number,y:number,end:number,b:number)=>{
      const copy=document.createElement('canvas');
      copy.width=end-x-3;
      copy.height=b-y-3;
      const ctx=copy.getContext('2d')!;
      ctx.drawImage(canvas,x+2,y+2,copy.width,copy.height,0,0,copy.width,copy.height);
      const pixels=ctx.getImageData(0,0,copy.width,copy.height).data;
      if(!pixels.some((v,i)=>i%4===0 && v<150)) throw Error('Empty region');
      return copy.toDataURL();
    };
    for(const [pageNo,y,b,...rows] of boxes) {
      if(last!==pageNo) {
        const page=await doc.getPage(pageNo+1);
        const viewport=page.getViewport({scale:2});
        if(Math.abs(viewport.width-1191)>1||Math.abs(viewport.height-1684)>1)throw Error('Unexpected page size');
        canvas.width=1191;canvas.height=1684;
        await page.render({canvasContext:canvas.getContext('2d')!,viewport}).promise;
        page.cleanup();
        last=pageNo;
      }
      const images=[cut(pageNo===23?175:186,y,1093,b)];
      const cols=rows.length===2?[[246,402],[459,629],[686,856],[913,1091]]:
        rows.length===3?[[246,629],[686,1091]]:[[246,1091]];
      const dx=pageNo===23?-11:0;
      for(let r=1;r<rows.length;r++) for(const [x,end] of cols)
        images.push(cut(x+dx,rows[r-1],end+dx,rows[r]));
      out.push(images);
    }
    return out;
  } finally { canvas.width=0; await task.destroy(); }
}
