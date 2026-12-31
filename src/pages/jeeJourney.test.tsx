import React from 'react';
import {render,screen,fireEvent,waitFor} from '@testing-library/react';
import {it,expect,vi} from 'vitest';
import {MemoryRouter,Routes,Route} from 'react-router-dom';
import TestAttemptPage from './TestAttemptPage';
import TestResultsPage from './TestResultsPage';
import {catalog,paperRows} from '@/lib/jeePaper';
import {sessionFields} from '@/lib/examScore';

const api=vi.hoisted(()=>({saveTestSessionLegacy:vi.fn(),getTestSession:vi.fn()}));
vi.mock('@/services/api',()=>({testsAPI:api}));
vi.mock('@/contexts/AuthContext',()=>({useAuth:()=>({isAuthenticated:true,user:{id:'student'}})}));
vi.mock('@/contexts/FeatureFlagContext',()=>({useFeatureFlag:()=>false}));
vi.mock('@/components/Header',()=>({default:()=>null}));
vi.mock('@/components/QuestionReportDialog',()=>({ReportButton:()=>null,QuestionReportDialog:()=>null}));
vi.mock('@/components/ShareCardDialog',()=>({default:()=>null}));
vi.mock('@/lib/questionPaperPdf',()=>({downloadQuestionPaperPdf:vi.fn()}));
vi.mock('@/lib/jeeMedia',()=>({prepareMedia:async()=>Array.from({length:90},()=>Array(5).fill('data:image/png;base64,AAAA'))}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:()=>({upsert:async()=>({error:null})})}}));
vi.mock('@/lib/plannerCache',()=>({invalidatePlannerCache:vi.fn()}));

it.each([catalog[0],catalog.find(p=>p.label==='8th Apr 2024 Shift 1')!,catalog.find(p=>p.label==='6th Apr 2023 Shift 1')!,catalog[catalog.length-1]])('attempt, reload, submit, review and recover $label from history',async p=>{
  localStorage.clear();
  const adv=p.key.length===48;
  const questions=paperRows(p);
  api.saveTestSessionLegacy.mockResolvedValue({data:{id:'cloud'}});
  localStorage.setItem('currentTest',JSON.stringify({
    ownerId:'student',id:'pilot',title:'PYQ Mock',sessionId:'cloud',paperHash:p.hash,
    questions,duration:180,startTime:new Date().toISOString(),examPattern:adv?'JEE Advanced':'JEE Mains'
  }));
  const mount=(path='/test-attempt')=>render(<MemoryRouter initialEntries={[path]}><Routes>
    <Route path="/test-attempt" element={<TestAttemptPage/>}/>
    <Route path="/test-results/:sessionId" element={<TestResultsPage/>}/>
  </Routes></MemoryRouter>);
  const view=mount();
  fireEvent.click(await screen.findByAltText('Option C'));
  if(adv){
    fireEvent.click(screen.getAllByRole('button',{name:/Question 5 /})[0]);
    fireEvent.click(await screen.findByAltText('Option A'));
  }
  view.unmount();
  const restored=mount();
  await screen.findByAltText('Option C');
  if(adv)expect(screen.getByText(/Select all correct/)).toBeTruthy();
  fireEvent.click(screen.getAllByText('Submit Test')[0]);
  fireEvent.click(screen.getByText('Confirm & Submit'));
  fireEvent.click(await screen.findByText('View Details'));
  await waitFor(()=>expect(screen.getAllByAltText('Question and diagrams')).toHaveLength(p.key.length));
  const fields=sessionFields(api.saveTestSessionLegacy.mock.calls.slice(-1)[0][8]);
  expect(fields.score_summary).toMatchObject({earned:p.key.length===90?(p.key[0]==="3"?4:-1):4,maximum:adv?180:300});
  restored.unmount();
  localStorage.clear();
  api.getTestSession.mockResolvedValue({data:{session:{...fields,title:'PYQ Mock',total_questions:questions.length},answers:fields.answers,questions}});
  mount('/test-results/cloud');
  fireEvent.click(await screen.findByText('View Details'));
  await waitFor(()=>expect(screen.getAllByAltText('Question and diagrams')).toHaveLength(p.key.length));
  expect(screen.getAllByText('Your Answer:')).toHaveLength(adv?30:60);
  expect(screen.getAllByText('Your Answer')).toHaveLength(adv?18:p.key.length===90?30:15);
  if(adv){
    expect(screen.getByText('+1 mark')).toBeTruthy();
    expect(screen.getByText(/1 partial-credit response[.]/)).toBeTruthy();
  }
},20000);
