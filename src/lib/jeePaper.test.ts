import {describe,it,expect} from 'vitest';
import advanced from './advanced2025.json';
import {catalog,catalogFor,grade,paperRows,evaluatePaper,isAdvanced} from './jeePaper';
import {buildNtaLayout} from './ntaLayout';
import {examScore,snapshot,sessionFields} from './examScore';

describe('JEE archive',()=>{
  it('lists the 28 mapped shifts and one Advanced paper only, respecting year limits',()=>{
    expect(catalogFor('JEE Mains',3)).toHaveLength(28);
    expect(catalogFor('JEE Mains',2)).toHaveLength(27);
    expect(catalogFor('JEE Mains',1)).toHaveLength(19);
    expect(catalogFor('JEE Advanced',2)).toHaveLength(1);
    expect(catalogFor('NEET',10)).toEqual([]);
    const ids=catalog.flatMap(p=>paperRows(p).map(q=>q.id));
    expect(new Set(ids).size).toBe(2148);
    ids.forEach(id=>expect(id).toMatch(/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/));
  });
  it.each(catalog)('validates $label, total marks, order and history',p=>{
    const qs=paperRows(p);
    const adv=isAdvanced(p);
    expect(buildNtaLayout(qs).map(s=>s.sections.map(x=>x.indices.length))).toEqual(Array(3).fill(adv?[4,3,6,3]:[20,5]));
    const answers=Object.fromEntries(qs.map((q,i)=>{
      const k=p.key[i].split('|')[0].split(':')[0];
      return [q.id,{selectedOption:q.question_type.startsWith('numerical')?'NUM:'+(k==='NN'?'0':k):adv?k:'ABCD'[Number(k)-1]||'',timeSpent:10}];
    }));
    const results=evaluatePaper(p.hash,qs,answers);
    const paper={...snapshot(results,adv?'JEE Advanced':'JEE Mains'),paperHash:p.hash};
    const saved=sessionFields(paper);
    expect(saved.score_summary).toMatchObject({earned:adv?180:300,maximum:adv?180:300,score:100,paperHash:p.hash});
    expect(saved.question_ids).toEqual(qs.map(q=>q.id));
    expect(examScore(evaluatePaper(p.hash,qs,saved.answers)).earned).toBe(adv?180:300);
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
