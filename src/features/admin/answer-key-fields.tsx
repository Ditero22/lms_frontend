import { useState } from 'react';
import { field } from '@/components/live-ui';
import type { AnswerMode } from '@/components/objective-answer';
function lines(data:FormData,name:string){return String(data.get(name)??'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean);}
export function answerKey(data:FormData){
  return {mode:data.get('mode'),options:lines(data,'options'),accepted:lines(data,'accepted')};
}
export function AnswerKeyFields(){
  const [mode,setMode]=useState<AnswerMode>('single');
  return <><label>Answer format<select name="mode" value={mode} onChange={e=>setMode(e.target.value as AnswerMode)} className={field}>
    <option value="single">Multiple choice · one answer</option><option value="multiple">Multiple choice · select all</option><option value="blank">Fill in the blank</option></select></label>
    {mode!=='blank' && <label>Answer choices (one per line)<textarea name="options" className={field} rows={3} required/></label>}
    <label>{mode==='blank'?'Accepted short answers':mode==='multiple'?'Correct choices':'Correct choice'} (one per line)<textarea className={field} rows={2} name="accepted" required/></label></>;
}
