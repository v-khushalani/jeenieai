import archive from './mainArchive.json';
import advanced from './advanced2025.json';
import mainOptional from './mainOptional.json';
import shifts from './jeeShifts.json';
import { mark, subjects, type Shift } from './shiftExam';

export const isAdvanced = (p: Shift) => p.hash === advanced.hash;
const september2020:Shift={"hash":"a8f55943829c4d40d4718ce90b1211d73734f57c7cc82dbda7e2fb33f2506d56","year":2020,"label":"4th Sep 2020 Shift 1","key":["2","3","3","4","2","3","2","1","3","1","3","4","1","2","2","1","2","4","2","3","11","20","266:267","6.25","10553:10554","1","4","1","4","2","2","1","2","2","2","4","3","2","1","2","2","2","4","2","3","3400","600","60","85","4","2","4","2","2","3","2","3","2","3","3","4","2","3","1","2","4","2","3","1","4","5","8","10","3","3"]};
export const catalog = [...shifts, ...mainOptional, september2020, ...archive, advanced];
export const archiveByHash = new Map(archive.map(p=>[p.hash,p]));
export const hasOptional = (p?:Shift) => !!p && p.year>=2021 && p.year<=2024;
export const maximumMarks = (p:Shift) => isAdvanced(p)?180:(p.year<2020?360:300)-4*p.key.filter(k=>k==='U').length;
export const paperByHash = (hash?: string) => catalog.find(p => p.hash === hash);
export const itemId = (p: Shift, i: number) =>
  p.hash.slice(0,28).replace(/^(.{8})(.{4})(.{4})(.{4})/,'$1-$2-$3-$4-') + String(i+1).padStart(4,'0');

export function rules(p: Shift, i: number) {
  const adv = isAdvanced(p);
  const n = i % (adv ? 16 : p.key.length===90 ? 30 : 25);
  const section = adv ? n < 4 ? 1 : n < 7 ? 2 : n < 13 ? 3 : 4 : p.year<2020 || n < 20 ? 1 : 2;
  const numeric = adv ? section === 3 : section === 2;
  const multi = adv && section === 2;
  return {
    subject: (p.year===2020 || (archiveByHash.has(p.hash) && p.year<2025) ? ['Physics','Chemistry','Mathematics'] : subjects)[Math.floor(i/(adv ? 16 : p.key.length===90 ? 30 : 25))],
    section: adv ? 'Section '+section : section===1?'Section A':'Section B',
    question_type: numeric ? (adv || p.year===2020 || p.key[i].includes('.')) ? 'numerical_decimal' : 'numerical_int' : multi ? 'multi_correct' : 'single_correct',
    correctMarks: adv && section === 1 ? 3 : 4,
    incorrectMarks: (adv || p.year<=2021) && numeric ? 0 : multi ? -2 : -1,
  };
}

export function paperRows(p: Shift) {
  return p.key.map((_,i) => {
    const meta = rules(p,i);
    const option = (s:string) => meta.question_type.startsWith('numerical') ? '' : s;
    return {...meta, id:itemId(p,i), paperHash:p.hash, ordinal:i, question:'Question '+(i+1),
      option_a:option('A'),option_b:option('B'),option_c:option('C'),option_d:option('D')};
  });
}

export function catalogFor(exam:string,limit:number) {
  const papers=catalog.filter(p=>exam===(isAdvanced(p)?'JEE Advanced':'JEE Mains'))
    .sort((a,b)=>b.year-a.year || Date.parse(a.label.replace(/(\d+)(st|nd|rd|th)/,'$1').split(' ').slice(0,3).join(' '))-Date.parse(b.label.replace(/(\d+)(st|nd|rd|th)/,'$1').split(' ').slice(0,3).join(' ')) ||
      a.label.localeCompare(b.label,'en',{numeric:true}));
  const years=[...new Set(papers.map(p=>p.year))].slice(0,limit);
  return papers.filter(p=>years.includes(p.year)).map(p=>({
    year:p.year,session:p.label.replace(' '+p.year,''),hash:p.hash,ids:p.key.map((_,i)=>itemId(p,i))
  }));
}

export function grade(p:Shift,i:number,answer:string) {
  const key=p.key[i];
  const {correctMarks,incorrectMarks,question_type}=rules(p,i);
  const numeric=question_type.startsWith('numerical');
  const value=answer.startsWith('NUM:') ? answer.slice(4) : '';
  const valid=value.trim()!=='' && Number.isFinite(Number(value));
  if(key==='U') return {points:0,maximum:0,dropped:true,correctOption:'Unscored (disputed key)',isCorrect:false};
  const right=numeric ? key==='NN'?'Any non-negative integer':key.split(':').join(' to ').split('|').join(' or ')
    : isAdvanced(p)?key:key.split('|').map(x=>'ABCD'[Number(x)-1]).join(',');
  const selected=answer.split(',').filter(Boolean);
  let points=0;
  if(hasOptional(p) && numeric && key==='D') {
    return {points:valid ? 4 : 0, maximum:4, dropped:true, correctOption:'Dropped (+4 if attempted)',isCorrect:false};
  }
  if(key==='D' && !isAdvanced(p)) return {points:4,maximum:4,dropped:true,correctOption:'Dropped (+4)',isCorrect:false};
  if(answer){
    if(!isAdvanced(p) && !(p.year<=2021 && numeric)){
      const code=numeric ? valid && (question_type === "numerical_decimal" || Number.isInteger(Number(value))) ? value : 'invalid' : String('ABCD'.indexOf(answer)+1);
      points=mark(code,key);
    }else if(numeric){
      const ok=valid && key.split('|').some(pair=>{
        const [lo,hi=lo]=pair.split(':').map(Number);
        return Number(value)>=lo && Number(value)<=hi;
      });
      points=ok?correctMarks:incorrectMarks;
    }else{
      const expected=key.split(',');
      const subset=selected.length>0 && new Set(selected).size===selected.length && selected.every(x=>expected.includes(x));
      points=!subset ? incorrectMarks : selected.length===expected.length ? correctMarks : selected.length;
    }
  }
  return {points,maximum:correctMarks,correctOption:right,isCorrect:points===correctMarks};
}

export function evaluatePaper(hash:string,questions:{id:string}[],answers:Record<string,{selectedOption:string;timeSpent:number;isMarkedForReview?:boolean}>) {
  const p=paperByHash(hash);
  if(!p || questions.length!==p.key.length || questions.some((q,i)=>q.id!==itemId(p,i))) throw Error('Paper identity mismatch');
  // Count up to five selected responses per subject. Pad unused slots to keep 300 marks.
  const optional = new Set<number>();
  if(hasOptional(p)) {
    for(const start of [20,50,80]){
      const indices=Array.from({length:10},(_,j)=>start+j);
      const selected=indices.filter(i=>answers[questions[i].id]?.selectedOption);
      if(selected.length>5) throw Error('Section B allows five responses per subject');
      const counted=new Set(selected);
      for(const i of indices) {
        if(counted.size<5) counted.add(i);
        else if(!counted.has(i)) optional.add(i);
      }
    }
  }
  return questions.map(({id},i)=>{
    const a=answers[id];
    const selectedOption=a?.selectedOption || '';
    return {questionId:id,selectedOption,subject:rules(p,i).subject,timeSpent:a?.timeSpent || 0,
      isMarkedForReview:!!a?.isMarkedForReview,...grade(p,i,selectedOption),...(optional.has(i)?{maximum:0}:{})};
  });
}
