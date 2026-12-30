import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import OriginalPapers from '../OriginalPapers';

vi.mock('@/contexts/AuthContext',()=>({useAuth:()=>({user:{id:'student'}})}));
vi.mock('@/components/educator/ProtectedPDFViewer',()=>({default:()=> <div>PDF loaded</div>}));
vi.mock('@/integrations/supabase/client',()=>({supabase:{
  storage:{from:()=>({createSignedUrl:async()=>({data:{signedUrl:'test'}})})},
  from:(name:string)=>({
    select(){return this},
    eq(){return this},
    then(resolve:(value:unknown)=>void){
      const paper={year:2026,session:'April',sha256:'abc',pages:30,url:'https://example.org/a.pdf'};
      resolve({data:name==='pyq_originals'?[paper]:[{...paper,session:'January',sha256:'xyz',question_ids:['111','333','222']}]});
    }
  })
}}));
it('keeps supplemental IDs in PDF order and saves responses by paper',async()=>{
  render(<OriginalPapers exam="JEE Mains" limit={2}/>);
  expect(await screen.findByText('Official archive')).toBeTruthy();
  fireEvent.click(screen.getByText('Third-party practice copy'));
  expect(await screen.findByText('PDF loaded')).toBeTruthy();
  fireEvent.click(screen.getByText('Next'));
  expect(screen.getByText(/ID 333/)).toBeTruthy();
  fireEvent.change(screen.getByPlaceholderText(/Option, multiple choices/),{target:{value:'B'}});
  fireEvent.click(screen.getByText('Back to papers'));
  fireEvent.click(screen.getByText('January'));
  fireEvent.click(await screen.findByText('Next'));
  expect(screen.getByDisplayValue('B')).toBeTruthy();
}, 15000);
