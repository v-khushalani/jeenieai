import { expect, it } from 'vitest';
import { examScore, sessionFields, snapshot } from '../examScore';

const rows = (n:number,correct:number,attempted:number) => Array.from({length:n},(_,i) => ({
  questionId:String(i),selectedOption:i<attempted?'A':'',isCorrect:i<correct,subject:'Physics',timeSpent:12,
  correctOption:'secret',explanation:'private',
}));
it('separates accuracy, attempts and marks in history and results',()=>{
  const paper=snapshot(rows(75,45,60),'JEE Mains');
  const fields=sessionFields(paper);
  expect(fields.score_summary).toEqual(examScore(paper.rows,paper.exam));
  expect(fields.score_summary).toMatchObject({earned:165,maximum:300,score:55,accuracy:75,attemptRate:80});
  expect(JSON.stringify(fields)).not.toContain('secret');
});
it('handles negative scores, rounding and skipped questions',()=>{
  expect(examScore(rows(180,0,180),'NEET').score).toBe(-25);
  expect(examScore(rows(3,1,1)).score).toBe(33.3);
  expect(examScore(rows(20,0,0))).toMatchObject({score:0,accuracy:0,attemptRate:0});
});
it('uses variable CET subject marks and zero penalties for Foundation',()=>{
  const mixed=rows(3,2,3);mixed[1].subject='Maths';
  expect(examScore(mixed,'MHT-CET')).toMatchObject({earned:3,maximum:4,score:75,accuracy:66.7});
  expect(examScore(mixed,'Foundation')).toMatchObject({earned:2,maximum:3,penalty:0});
});
it('rejects duplicate IDs',()=>expect(()=>examScore([...rows(1,1,1),...rows(1,1,1)])).toThrow());
