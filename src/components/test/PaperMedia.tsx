import { useEffect,useState } from 'react';
import { prepareMedia } from '@/lib/jeeMedia';

export function usePaperMedia(hash?:string) {
  const [state,set]=useState<{hash:string;rows?:string[][];failed?:boolean}>();
  const [retry,refresh]=useState(0);
  useEffect(()=>{
    if(!hash)return;
    let alive=true;
    set({hash});
    prepareMedia(hash).then(rows=>{if(alive)set({hash,rows})},()=>{if(alive)set({hash,failed:true})});
    return ()=>{alive=false};
  },[hash,retry]);
  const current=state?.hash===hash?state:undefined;
  return {rows:current?.rows,status:hash&&!current?.rows?
    <div role="status" className="p-6 text-center">{current?.failed?
      <button className="underline" onClick={()=>refresh(x=>x+1)}>Could not load this paper. Retry</button>:
      'Loading questions and diagrams…'}</div>:null};
}

export function PaperImage({row,option}:{row:string[];option?:string}) {
  if(row[0]?.startsWith('data:image/webp;')) {
    if(option)return <span>Option {'ABCD'.indexOf(option)+1}</span>;
    return <div className="bg-white">{row.map((src,i)=><img key={i} src={src} alt={'Question and diagrams, part '+(i+1)} className="block max-w-full h-auto" style={{filter:"contrast(1.32)"}}/>)}</div>;
  }
  const index=option?'ABCD'.indexOf(option)+1:0;
  return <img src={row[index]} alt={option?'Option '+option:'Question and diagrams'}
    className="block max-w-full h-auto bg-white rounded p-1" loading="lazy"/>;
}
