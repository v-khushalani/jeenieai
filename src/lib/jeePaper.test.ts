import {describe,it,expect} from 'vitest';
import advanced from './advanced2025.json';
import {catalog,catalogFor,grade,paperRows,evaluatePaper,isAdvanced} from './jeePaper';
import {buildNtaLayout} from './ntaLayout';
import {examScore,snapshot,sessionFields} from './examScore';

describe('JEE archive',()=>{
  it('lists the 185 mapped shifts and one Advanced paper only, respecting year limits',()=>{
    expect(catalogFor('JEE Mains',3)).toHaveLength(58);
    expect(catalogFor('JEE Mains',4)).toHaveLength(82);
    expect(catalogFor('JEE Mains',5)).toHaveLength(104);
    expect(catalogFor('JEE Mains',2)).toHaveLength(38);
    expect(catalogFor('JEE Mains',1)).toHaveLength(19);
    expect(catalogFor('JEE Advanced',2)).toHaveLength(1);
    expect(catalogFor('NEET',10)).toEqual([]);
    const mains=catalogFor('JEE Mains',14);
    expect(new Set(mains.map(p=>p.year+' '+p.session)).size).toBe(185);
    const ids=catalog.flatMap(p=>paperRows(p).map(q=>q.id));
    expect(new Set(ids).size).toBe(15888);
    expect(ids.every(id=>/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))).toBe(true);
  });
  it.each(catalog)('validates $label, total marks, order and history',p=>{
    const qs=paperRows(p);
    const adv=isAdvanced(p);
    expect(buildNtaLayout(qs).map(s=>s.sections.map(x=>x.indices.length))).toEqual(Array(3).fill(adv?[4,3,6,3]:p.year<2020?[30]:p.key.length===90?[20,10]:[20,5]));
    const answers=Object.fromEntries(qs.map((q,i)=>{
      const k=p.key[i].split('|')[0].split(':')[0];
      return [q.id,{selectedOption:p.year>=2021 && p.key.length===90 && i%30>=25 ? "" : q.question_type.startsWith('numerical')?'NUM:'+(k==='NN'?'0':k):adv?k:'ABCD'[Number(k)-1]||'',timeSpent:10}];
    }));
    const results=evaluatePaper(p.hash,qs,answers);
    const paper={...snapshot(results,adv?'JEE Advanced':'JEE Mains'),paperHash:p.hash};
    const max=(adv?180:p.year<2020?360:300)-4*p.key.filter(k=>k==='U').length;
    const saved=sessionFields(paper);
    expect(saved.score_summary).toMatchObject({earned:max,maximum:max,score:100,paperHash:p.hash});
    expect(saved.question_ids).toEqual(qs.map(q=>q.id));
    expect(examScore(evaluatePaper(p.hash,qs,saved.answers)).earned).toBe(max);
    expect(()=>evaluatePaper(p.hash,qs.slice(1),{})).toThrow();
    expect(()=>evaluatePaper(p.hash,qs.reverse(),{})).toThrow();
  });
  it('scores exact subsets, distractors, numerical boundaries and alternatives',()=>{
    for(const [i,a,points] of [[4,'A',1],[4,'C,A',4],[4,'A,D',-2],[4,'',0],[0,'D',-1],[17,'D',3],
      [8,'NUM:1.15',4],[8,'NUM:1.25',4],[8,'NUM:1.251',0],[26,'NUM:0.75',4],[27,'NUM:94',4],
      [27,'NUM:90',0],[42,'NUM:-29.8',4],[42,'NUM:29.8',4],[42,'NUM:0',0]] as const)
      expect(grade(advanced,i,a).points).toBe(points);
    expect(advanced.boxes).toHaveLength(48);
    advanced.boxes.forEach((box,i)=>{
      expect(box.slice(1).every((n,k)=>n>box[k] && n<1684)).toBe(true);
      expect(box.length===3).toBe(i%16>=7 && i%16<=12);
    });
  });
});

describe('2024 optional Section B',()=>{
  const p=catalog.find(x=>x.label==='6th Apr 2024 Shift 2')!;
  const qs=paperRows(p);
  const answers=(indices:number[])=>Object.fromEntries(indices.map(i=>[qs[i].id,{selectedOption:'NUM:0',timeSpent:1}]));
  it('scores dropped numericals only when attempted, and dropped MCQs even if blank',()=>{
    expect(grade(p,26,'').points).toBe(0);
    expect(grade(p,26,'NUM:0').points).toBe(4);
    expect(grade(catalog.find(x=>x.label==='6th Apr 2024 Shift 1')!,5,'').points).toBe(4);
  });
  it('counts late choices, applies limits per subject and rejects excess saved answers',()=>{
    const last=[25,26,27,28,29,55,56,57,58,59,85,86,87,88,89];
    const results=evaluatePaper(p.hash,qs,answers(last));
    expect(results.filter(r=>r.maximum===0)).toHaveLength(15);
    expect(last.every(i=>results[i].maximum===4)).toBe(true);
    expect(examScore(results).maximum).toBe(300);
    expect(examScore(evaluatePaper(p.hash,qs,{})).earned).toBe(0);
    expect(()=>evaluatePaper(p.hash,qs,answers([...last,20]))).toThrow(/five/);
  });
});

describe('Historical JEE Main schemes',()=>{
  it('applies the numerical penalty only from 2022 onwards',()=>{
    for(const year of [2020,2021,2022,2023,2024,2025]){
      const p=catalog.find(q=>q.year===year && q.key[20]!=='D' && q.key[20]!=='NN')!;
      expect(grade(p,20,'NUM:999999999').points).toBe(year<2022?0:-1);
    }
  });
  it('keeps disputed items visible without a penalty or credit',()=>{
    const disputed=catalog.flatMap(p=>p.key.flatMap((k,i)=>k==='U'?[grade(p,i,'A')]:[]));
    expect(disputed).toHaveLength(5);
    disputed.forEach(row=>expect(row).toMatchObject({points:0,maximum:0,dropped:true}));
  });
});
