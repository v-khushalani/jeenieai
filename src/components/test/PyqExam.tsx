import {useEffect,useRef,useState,type ReactNode} from 'react';
import {createPortal} from 'react-dom';
import {MathDisplay} from '@/components/admin/MathDisplay';
import {buildNtaLayout,isNumericalType,ntaStatus,type NtaStatus} from '@/lib/ntaLayout';
import {PaperImage} from './PaperMedia';
import './pyqExam.css';

type Item = Parameters<typeof buildNtaLayout>[0][number] & {
  id:string; question:string; question_text?:string|null;question_image_url?:string|null;
  option_a:string;option_b:string;option_c:string;option_d:string
};
type Answer = {selectedOption:string;isMarkedForReview:boolean};
type Props = {
  questions:Item[]; index:number; title:string; candidate:string; remaining:number;
  answers:Record<string,Answer>; rows?:string[][]; loading:ReactNode; optional:boolean;
  warning:boolean; unscored:boolean; marks:{correctMarks:number;incorrectMarks:number};
  move:(index:number,save?:Answer)=>void; confirm:boolean; close:()=>void;
  ask:()=>void; submit:()=>void; report:ReactNode
};
const states:Record<NtaStatus,string>={
  'not-visited':'Not Visited','not-answered':'Not Answered',answered:'Answered',
  marked:'Marked for Review','answered-marked':'Answered & Marked for Review'
};
const order=Object.keys(states) as NtaStatus[];
const two=(n:number)=>String(n).padStart(2,'0');
const clock=(s:number)=>[Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(two).join(':');
function Stem({q,row}:{q:Item;row?:string[]}){
  if(row)return <PaperImage row={row}/>;
  return <><MathDisplay text={q.question_text||q.question}/>{q.question_image_url && <img src={q.question_image_url} alt="Question diagram"/>}</>;
}
function Choices({q,row,value,pick}:{q:Item;row?:string[];value?:string;pick?:(v:string)=>void}){
  const multi=q.question_type==='multi_correct';
  const selected=value?.split(',').filter(Boolean)??[];
  return <div className={'cbt-choices'+(row?.[0].startsWith('data:image/webp;')?' combined':'')}>
    {[q.option_a,q.option_b,q.option_c,q.option_d].map((option,i)=>{
      if(!option)return null;
      const letter='ABCD'[i], checked=selected.includes(letter);
      const change=()=>pick?.(checked?selected.filter(x=>x!==letter).join(','):multi?[...selected,letter].sort().join(','):letter);
      return <label key={letter}>
        {pick?<input type={multi?'checkbox':'radio'} name="choice" aria-label={'Option '+letter}
          checked={checked} onChange={()=>{}} onClick={change}/>:<b>({i+1})</b>}
        {row?<PaperImage row={row} option={letter}/>:<MathDisplay text={option}/>}
      </label>;
    })}
  </div>;
}
function Keypad({value,pick,decimal}:{value:string;pick:(s:string)=>void;decimal:boolean}){
  const raw=value.slice(4);
  function edit(s:string){
    if(s.length<=24 && (decimal?/^-?\d*\.?\d*$/:/^-?\d*$/).test(s))pick(s?'NUM:'+s:'');
  }
  return <div className="cbt-pad">
    <input aria-label="Numerical answer" inputMode="none" autoComplete="off" value={raw} onChange={e=>edit(e.target.value)}/>
    {['7','8','9','4','5','6','1','2','3','−','0','.'].map(k=><button key={k} disabled={k==='.'&&!decimal}
      onClick={()=>edit(k==='−'?(raw.startsWith('-')?raw.slice(1):'-'+raw):raw+k)}>{k}</button>)}
    <button onClick={()=>edit('')}>Clear</button><button onClick={()=>edit(raw.slice(0,-1))}>Backspace</button>
  </div>;
}
export default function PyqExam(p:Props){
  const {index,questions,answers,rows}=p;
  const q=questions[index], row=rows?.[index], saved=answers[q.id]?.selectedOption||'';
  const [draft,setDraft]=useState<string>();
  const [message,setMessage]=useState('');
  const [paper,setPaper]=useState(false);
  const [palette,setPalette]=useState(()=>window.innerWidth>800);
  const [zoom,setZoom]=useState(false);
  const panel=useRef<HTMLDivElement>(null);
  const value=draft??saved;
  const numeric=isNumericalType(q.question_type);
  const tabs=buildNtaLayout(questions).flatMap(s=>s.sections.map(sec=>({...sec,subject:s.subject})));
  const active=tabs.find(t=>t.indices.includes(index))!;
  const statuses=questions.map((x,i)=>ntaStatus(answers[x.id]??(i===index?{}:undefined)));
  const count=(state:NtaStatus)=>statuses.filter(s=>s===state).length;
  const used=active.indices.filter(i=>answers[questions[i].id]?.selectedOption).length;
  const pick=(s:string)=>{setDraft(s);setMessage('')};
  function go(to:number,save?:Answer){
    if(to===index&&!save){if(window.innerWidth<=800)setPalette(false);return}
    p.move(to,save);setDraft(undefined);setMessage('');setZoom(false);
    if(panel.current)panel.current.scrollTop=panel.current.scrollLeft=0;
    if(window.innerWidth<=800)setPalette(false);
  }
  function save(mark:boolean,record:boolean){
    const choice=record?value:'';
    if(record&&!choice){setMessage('Select or enter an answer first. Use Next to skip.');return}
    if(choice && numeric && (!choice.slice(4).trim() || !Number.isFinite(Number(choice.slice(4))))){
      setMessage('Enter a valid number.');return;
    }
    if(choice && numeric && p.optional && !saved && used>=5){
      setMessage('Only five responses are allowed in this section. Clear a saved response first.');return;
    }
    go((index+1)%questions.length,{selectedOption:choice,isMarkedForReview:mark});
  }
  const activeStart=active.indices[0];
  const dialog=p.confirm||paper;
  const tab=useRef<HTMLButtonElement>(null);
  const shell=useRef<HTMLDivElement>(null);
  useEffect(()=>{tab.current?.scrollIntoView?.({block:"nearest",inline:"nearest"})},[activeStart]);
  useEffect(()=>{if(shell.current)shell.current.inert=dialog},[dialog]);
  return createPortal(<div className="pyq-cbt" onKeyDown={e=>{if(e.key==='Escape'){if(p.confirm)p.close();else setPaper(false)}}}>
    <div className="cbt-shell" ref={shell}>
      <div className="cbt-head"><strong>JEEnie</strong><span>{p.title}</span><button onClick={()=>setPaper(true)}>Question Paper</button></div>
      <div className="cbt-info"><b>[ {p.candidate} ]</b><span>Remaining Time: <strong role="timer" className={p.remaining<300?'urgent':''}>{clock(p.remaining)}</strong></span></div>
      {p.warning&&<div role="alert">Device storage unavailable. Keep this page open.</div>}
      <div className="cbt-tabs">{tabs.map(t=><button key={t.indices[0]} ref={t===active?tab:undefined} aria-pressed={t===active}
        onClick={()=>go(t.indices[0])}>{t.subject} {t.label}</button>)}</div>
      <div className="cbt-work">
        <div className="cbt-left">
          <div className="cbt-meta"><b>Question No. {index+1}</b>
            <span>{p.unscored?'Unscored':('Marks: +'+p.marks.correctMarks+' / '+p.marks.incorrectMarks)}</span>
            <button onClick={()=>setZoom(!zoom)}>{zoom?'Fit':'Zoom'}</button>{p.report}
            <button className="cbt-mobile" onClick={()=>setPalette(true)}>Palette</button>
          </div>
          <div className="cbt-question" ref={panel}>
            {p.loading||<div className={zoom?'cbt-zoom':''}>
              <Stem q={q} row={row}/>
              {numeric?<><p>Enter your numerical answer {p.optional&&' ('+used+'/5 saved)'}</p>
                <Keypad decimal={q.question_type!=='numerical_int'} value={value} pick={pick}/></>:
              <>{q.question_type==='multi_correct'&&<p>Select all correct options.</p>}<Choices q={q} row={row} value={value} pick={pick}/></>}
            </div>}
          </div>
          <div className="cbt-actions">
            {message&&<div role="alert">{message}</div>}
            <button className="green" onClick={()=>save(false,true)}>Save &amp; Next</button>
            <button className="amber" onClick={()=>save(true,true)}>Save &amp; Mark For Review</button>
            <button onClick={()=>go(index,{selectedOption:'',isMarkedForReview:false})}>Clear Response</button>
            <button className="blue" onClick={()=>save(true,false)}>Mark For Review &amp; Next</button>
          </div>
          <div className="cbt-foot">
            <button disabled={!index} onClick={()=>go(index-1)}>« Back</button>
            <button disabled={index===questions.length-1} onClick={()=>go(index+1)}>Next »</button>
            <button aria-label="Scroll to top" onClick={()=>{if(panel.current)panel.current.scrollTop=0}}>↑</button>
            <button aria-label="Scroll to bottom" onClick={()=>{if(panel.current)panel.current.scrollTop=panel.current.scrollHeight}}>↓</button>
            <button className="green" onClick={p.ask}>Submit Test</button>
          </div>
        </div>
        <button className="cbt-fold" aria-label={palette?'Hide question palette':'Show question palette'} onClick={()=>setPalette(!palette)}>{palette?'›':'‹'}</button>
        {palette&&<aside className="cbt-side">
          <button className="cbt-mobile" onClick={()=>setPalette(false)}>Close palette ×</button>
          <div className="cbt-legend">{order.map(s=><div key={s}><span className={'cbt-cell '+s}>{count(s)}</span>
            <span>{states[s]}{s==='answered-marked'&&' (will be considered for evaluation)'}</span></div>)}</div>
          <div className="cbt-grid">{statuses.map((s,i)=><button key={i} aria-current={i===index?'step':undefined}
            aria-label={'Question '+(i+1)+' '+states[s]} className={'cbt-cell '+s} onClick={()=>go(i)}>{two(i+1)}</button>)}</div>
        </aside>}
      </div>
    </div>
    {dialog&&<div className="cbt-overlay"><div role="dialog" aria-modal="true" aria-label={p.confirm?'Exam Summary':'Question Paper'}>
      <div className="cbt-info"><b>{p.confirm?'Exam Summary':'Question Paper'}</b><button autoFocus onClick={()=>{setPaper(false);p.close()}}>Continue Test</button></div>
      {p.confirm?<div className="cbt-summary">
        <table><thead><tr><th>Section</th>{order.map(s=><th key={s}>{states[s]}</th>)}</tr></thead>
          <tbody>{tabs.map(t=><tr key={t.indices[0]}><td>{t.subject} {t.label}</td>{order.map(s=><td key={s}>{t.indices.filter(i=>statuses[i]===s).length}</td>)}</tr>)}</tbody>
        </table>
        {value!==saved&&<p role="alert">Your latest change to question {index+1} is unsaved. Only saved answers will count.</p>}
        <p>Are you sure you want to submit? You cannot change your answers afterwards.</p>
        <button className="green" onClick={p.submit}>Confirm &amp; Submit</button>
      </div>:p.loading||questions.map((item,i)=><div key={item.id} className="cbt-preview">
        <button onClick={()=>{setPaper(false);go(i)}}>Question No. {i+1}</button>
        <Stem q={item} row={rows?.[i]}/>{!isNumericalType(item.question_type)&&!rows?.[i]?.[0]?.startsWith('data:image/webp;')&&<Choices q={item} row={rows?.[i]}/>}
      </div>)}
    </div></div>}
  </div>,document.body);
}
