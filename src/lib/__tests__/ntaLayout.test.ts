import { describe, it, expect } from 'vitest';
import { orderForNta, buildNtaLayout, ntaStatus, assembleMock } from '../ntaLayout';

const qs = [
  { id: 1, subject: 'Mathematics', question_type: 'single_correct' },
  { id: 2, subject: 'Physics', question_type: 'numerical_int' },
  { id: 3, subject: 'Chemistry', question_type: 'single_correct' },
  { id: 4, subject: 'Physics', question_type: 'single_correct' },
];
const subjects = ['Physics', 'Chemistry', 'Mathematics'];

describe('NTA layout', () => {
  it('orders Physics → Chemistry → Maths, MCQs before numericals', () => {
    expect(orderForNta(qs, subjects).map((q) => q.id)).toEqual([4, 2, 3, 1]);
  });
  it('groups into subject tabs with Section A/B', () => {
    const l = buildNtaLayout(orderForNta(qs, subjects));
    expect(l.map((s) => s.subject)).toEqual(subjects);
    expect(l[0].sections).toEqual([
      { label: 'Section A', indices: [0] },
      { label: 'Section B', indices: [1] },
    ]);
  });
  it('answered + marked is its own state', () => {
    expect(ntaStatus({ selectedOption: 'A', isMarkedForReview: true })).toBe('answered-marked');
    expect(ntaStatus({ selectedOption: '', isMarkedForReview: true })).toBe('marked');
    expect(ntaStatus(undefined)).toBe('not-visited');
  });
});

import { getExamPattern } from '../../config/examPatterns';
const make = (subject: string, question_type: string, n: number) =>
  Array.from({ length: n }, (_, i) => ({ subject, question_type, id: subject + question_type + i }));
const main = getExamPattern('JEE Main');
const neet = getExamPattern('NEET');
const pool = subjects.flatMap(s => [...make(s, 'single_correct', 40), ...make(s, 'numerical_int', 5)]);
const pcb = [...make('Physics','single_correct',80), ...make('Chemistry','single_correct',60),
  ...make('Botany','single_correct',45), ...make('Zoology','single_correct',45)];

describe('strict full papers', () => {
  it('builds exactly 45/45/90 single choice questions in 180 minutes', () => {
    const paper = assembleMock([...pool, ...pcb], neet);
    expect([neet.duration, neet.totalMarks, paper.length]).toEqual([180,720,180]);
    expect(buildNtaLayout(paper).map(s => s.sections.map(a => a.indices.length))).toEqual([[45],[45],[90]]);
    expect(new Set(paper.map(q => q.id)).size).toBe(180);
  });
  it('rejects 89 biology questions even with excess physics or multiple-correct items', () => {
    expect(() => assembleMock([...pcb.slice(0,-1), ...make('Biology','multi_correct',4)],neet)).toThrow(/89\/90/);
  });
  it('uses exactly 20 + 5 per subject in JEE Main', () => {
    const paper = assembleMock(pool,main);
    expect([main.duration,main.totalMarks,paper.length]).toEqual([180,300,75]);
    expect(buildNtaLayout(paper).map(s => s.sections.map(a => a.indices.length))).toEqual([[20,5],[20,5],[20,5]]);
  });
  it('rejects substitutions in either direction and ignores duplicate IDs', () => {
    const short = pool.slice(0,-1);
    expect(() => assembleMock([...short,...short],main)).toThrow(/4\/5/);
    expect(() => assembleMock([...pool.slice(21),...make('Physics','numerical_decimal',40)],main)).toThrow(/19\/20/);
    expect(() => assembleMock(pool.filter(q => q.question_type === 'single_correct'),main)).toThrow(/0\/5/);
  });
});
