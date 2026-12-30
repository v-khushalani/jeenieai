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
