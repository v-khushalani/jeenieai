import {afterEach,expect,it,vi} from 'vitest'
import {act,renderHook,waitFor} from '@testing-library/react'
import shifts from './jeeShifts.json'
import {fresh,persist,syncStatus,useShiftHistory} from './shiftStore'

const db=vi.hoisted(()=>({rows:new Map<string,{revision:string;id:string}>(),down:false}))
vi.mock('@/integrations/supabase/client',()=>({supabase:{from:()=>{
 let id='',revision='',payload:{id?:string;revision:string}|undefined,insert=false
 return {
 select(){return this},order(){return this},range(){return Promise.resolve({data:[...db.rows.values()]})},
 eq(key:string,v:string){if(key==='id')id=v;if(key==='revision')revision=v;return this},
 insert(row:{id:string;revision:string}){insert=true;payload=row;id=row.id;return this},
 update(row:{revision:string}){payload=row;return this},
 async maybeSingle(){
 if(db.down)throw Error('offline')
 const existing=db.rows.get(id)
 if(!payload)return {data:existing}
 if(insert&&existing)return {error:{code:'23505'}}
 if(!insert&&existing?.revision!==revision)return {data:null}
 const value={...existing,...payload,id}
 db.rows.set(id,value)
 return {data:value}
 }
 }
}}}))
afterEach(()=>{db.down=false;db.rows.clear();localStorage.clear()})
it('keeps an unsynced answer through a network failure then retries on reconnect',async()=>{
 const run=fresh('offline-student',shifts[0])
 const hook=renderHook(()=>useShiftHistory(run.owner))
 await waitFor(()=>expect(hook.result.current.ready).toBe(true))
 db.down=true
 act(()=>persist(run))
 await act(async()=>{await Promise.resolve()})
 expect(syncStatus(run)).toMatch(/pending|Offline/)
 expect(localStorage.getItem('jee-shift-v2:'+run.owner+':'+run.id)).toContain(run.revision)
 db.down=false
 act(()=>window.dispatchEvent(new Event('online')))
 await waitFor(()=>expect(syncStatus(run)).toBe('Cloud saved'))
 expect(db.rows.get(run.id)?.revision).toBe(run.revision)
 hook.unmount()
})
it('does not overwrite a newer device revision',async()=>{
 const run=fresh('concurrent-student',shifts[0])
 persist(run)
 await waitFor(()=>expect(syncStatus(run)).toBe('Cloud saved'))
 db.rows.set(run.id,{id:run.id,revision:'other-device'})
 persist({...run,revision:crypto.randomUUID(),index:22})
 await waitFor(()=>expect(syncStatus(run)).toMatch(/Another device/))
 expect(db.rows.get(run.id)?.revision).toBe('other-device')
})
