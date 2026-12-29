import { expect, it } from 'vitest';
import { getExamPattern } from '@/config/examPatterns';
import { archive, freshPool, priorIds, type Entry } from '../paperSelection';
import { assembleMock, PaperShortage } from '../ntaLayout';

const main = getExamPattern('JEE Main');
const advanced = getExamPattern('JEE Advanced');
const row = (id:string, props:Partial<Entry> = {}):Entry => ({
  id, exam:'JEE Main', pyq_exam:'JEE_MAINS', subject:'Physics', question_type:'single_correct',
  is_pyq:true, pyq_year:2024, year:null, pyq_session:'01 Feb Shift 1', content_hash:id, ...props,
});
const fresh = (id:string, props:Partial<Entry> = {}) =>
  row(id,{is_pyq:false, pyq_year:null, pyq_session:null, ...props});

it('lists the latest available years and groups shifts without relying on the calendar', () => {
  const rows = [row('a'),row('b',{pyq_session:'01 Feb Shift 2'}),row('c',{pyq_year:2021}),
    row('d',{pyq_year:2008}),fresh('e')];
  expect(archive(rows,main,2).map(s=>[s.year,s.ids])).toEqual([[2024,['a']],[2024,['b']],[2021,['c']]]);
});
it('separates Advanced Paper 1 and Paper 2 from Main and conflicting metadata', () => {
  const adv = { exam:'JEE Advanced',pyq_exam:'JEE_ADVANCED' };
  const rows = [row('a',{...adv,pyq_session:'Paper 1'}),row('b',{...adv,pyq_session:'Paper 2'}),
    row('c'),row('conflict',{exam:'JEE Advanced'}),row('generic',{exam:'JEE',pyq_exam:null})];
  expect(archive(rows,advanced,10).map(s=>s.ids)).toEqual([['a'],['b']]);
  expect(archive(rows,main,10).flatMap(s=>s.ids)).toEqual(['c']);
});
it('keeps the same partial set on repeat and never fills gaps with random items', () => {
  const rows=[row('b'),row('a'),row('copy',{content_hash:'b'}),fresh('c')];
  expect(archive(rows,main,10)[0].ids).toEqual(['a','b']);
  expect(archive(rows.reverse(),main,10)[0].ids).toEqual(['a','b']);
});
it('keeps missing sessions separate, supports legacy years and rejects conflicting years', () => {
  const rows=[row('a',{year:2024,pyq_year:null,pyq_session:null}),row('b',{year:2022}),row('c')];
  expect(archive(rows,main,2).length).toBe(2);
  expect(archive(rows,main,2).flatMap(s=>s.ids).sort()).toEqual(['a','c']);
});
it('excludes practice attempts, previous paper IDs including skips, copies, PYQs and unknown flags', () => {
  const seen=priorIds([{question_id:'attempt'}],[{question_ids:['skipped','answered']}]);
  const rows=[fresh('attempt'),fresh('skipped'),fresh('answered'),fresh('dup',{content_hash:'skipped'}),
    row('past'),fresh('unknown',{is_pyq:null}),fresh('year',{year:2022}),
    fresh('new'),fresh('copy',{content_hash:'new'})];
  expect(freshPool(rows,main,seen).map(q=>q.id)).toEqual(['new']);
});
it('produces disjoint complete mocks and refuses to recycle after exhaustion', () => {
  const rows=main.subjects.flatMap(subject=>Array.from({length:50},(_,i)=>fresh(subject+i,
    {subject,question_type:i%5===0?'numerical_int':'single_correct'})));
  const history=new Set<string>();
  const start=()=>assembleMock(freshPool(rows,main,history),main);
  for(let i=0;i<2;i++){
    const paper=start();
    expect(paper).toHaveLength(75);
    paper.forEach(q=>history.add(q.id));
  }
  expect(history.size).toBe(150);
  expect(start).toThrow(PaperShortage);
});
it('does not silently substitute a different exam or use PYQs when stock is empty', () => {
  expect(freshPool([fresh('a'),row('b')],advanced,new Set())).toEqual([]);
  expect(archive([row('a')],getExamPattern('NEET'),2)).toEqual([]);
  expect(()=>priorIds([],[{question_ids:'bad data'}])).toThrow(PaperShortage);
});
