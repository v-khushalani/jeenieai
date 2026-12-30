import { lazy, Suspense, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import safeStorage from '@/utils/safeStorage';
import { useAuth } from '@/contexts/AuthContext';

const Viewer = lazy(() => import('@/components/educator/ProtectedPDFViewer'));
type Paper = {year:number;session:string;sha256:string;pages:number;url:string;question_ids?:string[]};
const exams: Record<string,string> = {'JEE Mains':'JEE Main','JEE Advanced':'JEE Advanced',NEET:'NEET','MH-CET':'MHT-CET'};

function Reader({paper, close, exam}: {paper:Paper;close:()=>void;exam:string}) {
  const minutes = exam === 'NEET' && paper.year >= 2022 && paper.year <= 2024 ? 200 : 180;
  const {user} = useAuth();
  const [url,setUrl] = useState('');
  const [failed,setFailed] = useState(false);
  const [end,setEnd] = useState(0);
  const [now,setNow] = useState(Date.now);
  const key = 'pyq-responses:'+user?.id+':'+paper.sha256;
  const [answers,setAnswers] = useState<Record<number,string>>(()=>safeStorage.getJSON(key,{}) || {});
  const [saved,setSaved] = useState(true);
  const [positions,setPositions] = useState<{ordinal:number;official_id:string|null}[]>([]);
  const [selected,setSelected] = useState(1);
  const [orderFailed,setOrderFailed] = useState(false);
  useEffect(()=>{
    let active=true;
    if (paper.question_ids?.length) {
      setPositions(paper.question_ids.map((official_id,i)=>({official_id,ordinal:i+1})));
      return;
    }
    supabase.from('pyq_question_order').select('ordinal,official_id')
      .eq('paper_sha256',paper.sha256).order('ordinal').then(({data,error})=>{
        if(!active) return;
        if(error || !data?.length || data.some((r,i)=>r.ordinal!==i+1)) setOrderFailed(true);
        else setPositions(data);
      });
    return ()=>{active=false};
  },[paper]);
  useEffect(()=>{
    let active=true;
    supabase.storage.from('pyq-originals').createSignedUrl(paper.sha256+'.pdf', 14400)
      .then(({data,error})=>{
        if(!active) return;
        if(error || !data?.signedUrl) setFailed(true);
        else setUrl(data.signedUrl);
      }).catch(()=>{if(active) setFailed(true)});
    return ()=>{active=false};
  },[paper]);
  useEffect(()=>{
    if(!end) return;
    const id=setInterval(()=>{const t=Date.now();setNow(t);if(t>=end)clearInterval(id)},1000);
    return ()=>clearInterval(id);
  },[end]);
  const remaining=Math.max(0,Math.ceil((end-now)/1000));
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <Button variant="outline" onClick={close}>Back to papers</Button>
      {url && (end ? <strong>{remaining ? Math.floor(remaining/60)+'m '+(remaining%60)+'s left' : 'Time up'}</strong>
        : <Button onClick={()=>{const t=Date.now(); setNow(t); setEnd(t+minutes*60000)}}>Start {minutes} min timer</Button>)}
    </div>
    <div className="text-sm">{exam} · {paper.year} · {paper.session} · {paper.pages} pages</div>
    <p className="text-xs">Self-practice only. Files may include answers. Third-party copies may differ from the exam. No automated score or mock credit used. Closing the paper stops the optional timer.</p>
    {url ? <Suspense fallback={<p>Opening PDF…</p>}>
      <Viewer signedUrl={url} title={paper.session} className="h-[68dvh]" />
    </Suspense> : <p role="status">{failed ? 'Unable to open the saved copy. Use the source below.' : 'Opening PDF…'}</p>}
    <a className="underline text-sm" href={paper.url} target="_blank" rel="noopener noreferrer">Source PDF ↗</a>
    {orderFailed && <p role="alert">Answer sheet unavailable. Reopen the paper to retry.</p>}
    {!!positions.length && <section className="space-y-2">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <strong>Answer sheet</strong>
        <span>{positions.filter(p=>answers[p.ordinal]?.trim()).length} / {positions.length} answered</span>
      </div>
      <p className="text-xs">Positions follow the PDF from start to finish, even where printed numbering restarts. Answers stay on this device.</p>
      <div className="flex items-center justify-between gap-2">
        <Button variant="outline" disabled={selected===1} onClick={()=>setSelected(selected-1)}>Previous</Button>
        <select aria-label="Paper position" className="p-2 rounded border bg-background" value={selected} onChange={e=>setSelected(Number(e.target.value))}>
          {positions.map(p=><option key={p.ordinal} value={p.ordinal}>{p.ordinal}{answers[p.ordinal]?.trim()?' ✓':''}</option>)}
        </select>
        <Button variant="outline" disabled={selected===positions.length} onClick={()=>setSelected(selected+1)}>Next</Button>
      </div>
      <label className="block text-sm">Position {selected} {positions[selected-1]?.official_id && '· ID '+positions[selected-1].official_id}
        <input className="mt-1 w-full border rounded-lg p-3 bg-background" maxLength={150}
          placeholder="Option, multiple choices, match or number" value={answers[selected]||''}
          onChange={e=>{const next={...answers,[selected]:e.target.value};setAnswers(next);setSaved(safeStorage.setJSON(key,next))}}/>
      </label>
      {!saved && <p role="alert">Local save failed. Keep this tab open.</p>}
    </section>}
  </div>;
}

export default function OriginalPapers({exam,limit}:{exam:string;limit:number}) {
  const [all,setAll]=useState<Paper[]>([]);
  const [year,setYear]=useState('');
  const [paper,setPaper]=useState<Paper|null>(null);
  const [state,setState]=useState<'loading'|'ready'|'error'>('loading');
  const [retry,setRetry]=useState(0);
  useEffect(()=>{
    let active=true;
    setState('loading');
    const fields = 'year,session,sha256,pages,url' as const;
    Promise.all([
      supabase.from('pyq_originals').select(fields)
        .eq('exam',exams[exam]).eq('stored',true).eq('incomplete',false),
      supabase.from('pyq_practice_copies').select('year,session,sha256,pages,url,question_ids')
        .eq('exam',exams[exam]).eq('status','practice')
    ]).then(([official,copies])=>{
      if(!active)return;
      if(official.error){setState('error');return}
      const papers:Paper[] = [...official.data,...(copies.data || [])].sort((a,b)=>b.year-a.year);
      setAll(papers);setYear(String(papers[0]?.year||''));setState('ready');
    }).catch(()=>{if(active)setState('error')});
    return ()=>{active=false};
  },[exam,retry]);
  if(state==='loading')return <p role="status">Loading original papers…</p>;
  if(state==='error')return <Button onClick={()=>setRetry(x=>x+1)}>Could not load papers. Retry</Button>;
  if(!all.length)return <p>No original PDF available for this exam yet.</p>;
  if(paper)return <Reader key={paper.sha256} paper={paper} exam={exams[exam]} close={()=>setPaper(null)} />;
  const years=[...new Set(all.map(p=>p.year))].slice(0,limit);
  return <div className="space-y-3">
    <label className="font-semibold">2. Year
      <select className="ml-3 rounded-lg border p-2 bg-background" value={year} onChange={e=>setYear(e.target.value)}>
        {years.map(y=><option value={y} key={y}>{y}</option>)}
      </select>
    </label>
    <p className="text-sm">PDF order · Self-practice only · May include answers</p>
    <div className="grid gap-2 sm:grid-cols-2">
      {all.filter(p=>String(p.year)===year).sort((a,b)=>a.session.localeCompare(b.session,'en',{numeric:true})).map(p=>
        <button type="button" className="text-left p-3 rounded-lg bg-[#e6eeff] text-[#013062] hover:underline" key={p.sha256} onClick={()=>setPaper(p)}>
          <strong>{p.session}</strong>
          <span className="block text-xs">{p.question_ids ? 'Third-party practice copy' : 'Official archive'}</span><span className="block text-xs">{p.pages} pages · Open paper</span>
        </button>)}
    </div>
    {all.some(p=>p.question_ids) && <p className="text-xs">Third-party copies may differ from the official paper. Check figures and answers against the source.</p>}
  </div>;
}
