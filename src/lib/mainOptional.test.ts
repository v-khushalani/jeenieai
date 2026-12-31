import {webcrypto} from "node:crypto";
import {vi,afterEach} from "vitest";
afterEach(()=>{vi.unstubAllGlobals()});
import {readFileSync} from 'node:fs';
import {expect,it} from 'vitest';
import {grade} from './jeePaper';
import {unpackMainFrames} from './mainFrames';
import papers from './mainOptional.json';

it('checks every embedded paper against the client manifest and frame layout',async()=>{
  vi.stubGlobal("crypto",webcrypto);
  const sql=Array.from({length:5},(_,i)=>readFileSync(`supabase/migrations/20261231142${i}00_main_optional_media_${i+1}.sql`,'utf8')).join('\n')+readFileSync('supabase/migrations/20261231143000_main_optional.sql','utf8');
  const records=JSON.parse(sql.split("jsonb_to_recordset('")[1].split("'::jsonb")[0]);
  expect(records).toHaveLength(papers.length);
  for(const [i,p] of papers.entries()){
    const record=records[i];
    expect(record.hash).toBe(p.hash);
    expect(record.label).toBe(p.label);
    expect(record.key).toEqual(p.key.map((k,j)=>k==='D'?'DROP':j%30<20?'ABCD'[Number(k)-1]:k));
    expect(new Set(record.boxes.map((b:{officialId:string})=>b.officialId)).size).toBe(90);
    const marker="main_optional_media values ('"+p.hash+"','";
    const start=sql.indexOf(marker)+marker.length;
    const raw=JSON.parse(sql.slice(start,sql.indexOf("'::jsonb",start)));
    const frames=await unpackMainFrames(raw,p.digest,30);
    expect(frames.map(row=>row.length)).toEqual(record.boxes.map((b:{optionIds:string[]})=>b.optionIds.length+1));
    expect(frames.flat().every(v=>/^data:image\/(jpeg;base64,\/9j\/|png;base64,iVBOR)/.test(v))).toBe(true);
  }
});
it('accepts both final numerical keys on 10 April 2023',()=>{
  const p=papers.find(p=>p.label==='10th Apr 2023 Shift 1')!;
  expect(['30','60','45'].map(v=>grade(p,54,'NUM:'+v).points)).toEqual([4,4,-1]);
});
