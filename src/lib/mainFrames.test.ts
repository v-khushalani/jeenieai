import { webcrypto } from 'node:crypto';
import {vi,afterEach} from 'vitest';
afterEach(()=>{vi.unstubAllGlobals()});
import {it,expect} from 'vitest';
import {unpackMainFrames,frameDigests} from './mainFrames';
import {paperByHash,grade,rules} from './jeePaper';

const p=paperByHash(Object.keys(frameDigests)[0])!;
it('maps the January 21 morning key by question ID and handles numerical alternatives',()=>{
  expect(p.label).toBe('21st Jan 2026 Shift 1');
  expect(grade(p,0,'B').points).toBe(4);
  expect(grade(p,21,'NUM:1333').points).toBe(4);
  expect(grade(p,74,'NUM:6').points).toBe(4);
  const test={...p,key:[...p.key]};
  test.key[46]='3.5|4';
  expect(rules(test,46).question_type).toBe('numerical_decimal');
  for(const v of ['3.5','4'])expect(grade(test,46,'NUM:'+v).points).toBe(4);
  expect(grade(test,46,'NUM:3.6').points).toBe(-1);
});
it('rejects partial or reordered media and keeps 3 sets of 20 MCQs and 5 numericals',async()=>{
  vi.stubGlobal("crypto",webcrypto);
  const source=Array.from({length:315},(_,i)=>'/9j/'+i);
  const d=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source.join('')));
  const expected=Array.from(new Uint8Array(d),b=>b.toString(16).padStart(2,'0')).join('');
  const rows=await unpackMainFrames(source,expected);
  expect(rows).toHaveLength(75);
  rows.forEach((r,i)=>expect(r).toHaveLength(i%25<20?5:1));
  expect(rows[25][0]).toBe('data:image/jpeg;base64,/9j/105');
  await expect(unpackMainFrames(source.slice(1),expected)).rejects.toThrow();
  await expect(unpackMainFrames(source.reverse(),expected)).rejects.toThrow();
});
it('preserves the September 2020 subject order, ranges and numerical marking',()=>{
  const exam=paperByHash('a8f55943829c4d40d4718ce90b1211d73734f57c7cc82dbda7e2fb33f2506d56')!;
  expect([0,25,50].map(i=>rules(exam,i).subject)).toEqual(['Physics','Chemistry','Mathematics']);
  expect(grade(exam,0,'A').points).toBe(-1);
  expect(grade(exam,0,'B').points).toBe(4);
  expect(grade(exam,22,'NUM:266.25').points).toBe(4);
  expect(grade(exam,22,'NUM:267.01').points).toBe(0);
  expect(grade(exam,23,'NUM:6.25').points).toBe(4);
  expect(grade(exam,23,'NUM:6').points).toBe(0);
});
