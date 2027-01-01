import {supabase} from '@/integrations/supabase/client';
import {archiveFrames,frameDigests,unpackMainFrames} from './mainFrames';
import advanced from './advanced2025.json';
import {archiveByHash,isAdvanced,paperByHash,rules} from './jeePaper';

let latest: {hash:string; data:Promise<string[][]>} | undefined;

async function load(hash:string) {
  const p=paperByHash(hash);
  if(!p) throw Error('Unknown paper');
  if(archiveByHash.has(hash)||frameDigests[hash]) {
    const {data,error}=await supabase.rpc('main_frames' as never,{p_hash:hash} as never)
      .abortSignal(AbortSignal.timeout(30000));
    if(error) throw Error('Paper image download failed');
    if(archiveByHash.has(hash))return archiveFrames(data,hash,p.key.length);
    return unpackMainFrames(data,frameDigests[hash],p.key.length===90?30:25);
  }
  const [reader,source]=await Promise.all([
    import('./shiftImages'),
    supabase.storage.from('pyq-originals').download(hash+'.pdf')
  ]);
  if(source.error || !source.data) throw Error('Paper download failed');
  const bytes=await source.data.arrayBuffer();
  const frames=isAdvanced(p)?await reader.advancedImages(bytes,hash,advanced.boxes):
    await reader.shiftImages(bytes,hash,p.year===2025);
  if(frames.length!==p.key.length || frames.some((row,i)=>
    row.length!==(rules(p,i).question_type.startsWith('numerical')?1:5) || row.some(s=>!s.startsWith('data:image/png;base64,'))))
    throw Error('Incomplete paper');
  return frames;
}

export function prepareMedia(hash:string) {
  if(latest?.hash===hash)return latest.data;
  let timer:ReturnType<typeof setTimeout>;
  const timeout=new Promise<never>((_,reject)=>{
    timer=setTimeout(()=>reject(Error('Paper preparation timed out')),90000);
  });
  const data=Promise.race([load(hash),timeout]).finally(()=>clearTimeout(timer)).catch(e=>{
    if(latest?.data===data)latest=undefined;
    throw e;
  });
  latest={hash,data};
  return data;
}
