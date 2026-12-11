import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, ErrorMessage } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../ai/study-components';

type Policy={title:string;description:string;revision:string;passing_score:number;exam_minutes:number};
const field='mt-1 block w-full rounded-md border border-line bg-surface px-3 py-2 text-sm font-normal';
export function EditionEditor({courseId,number,page,index}:{courseId:string;number?:string;page?:Model<'TopicPage'>;index?:number}){
  const path='/ai-learning/courses/'+courseId+'/edition';
  const [open,setOpen]=useState(false);
  const data=usePrivate<Policy>(path,open);
  const {request,session}=useSession();
  const cache=useQueryClient();
  const toast=useToast();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState<unknown>();
  const [action,setAction]=useState('simplify');
  const [scope,setScope]=useState('page');
  async function submit(form:FormData){
    if(!data.data)return;
    setBusy(true);setError(undefined);
    try{
      const revision=data.data.revision;
      if(page){
        const content=action==='edit'?{title:form.get('title'),introduction:form.get('introduction'),worked_example:form.get('example'),takeaway:form.get('takeaway'),
          sections:(page.sections??[]).map((s,i)=>({...s,body:form.get('section'+i)})),
          checks:page.checks?.map(c=>({prompt:c.prompt,choices:c.choices,answer:c.choices[c.correct],explanation:c.explanation}))??[]}:undefined;
        await request(path+'/modules/'+number,'POST',{revision,action,scope,page:index,content});
      }else{
        await request(path,'PUT',{revision,title:form.get('title'),description:form.get('description'),passing_score:Number(form.get('passing')),exam_minutes:Number(form.get('minutes'))});
      }
      await cache.invalidateQueries({queryKey:['private',session?.user_id]});
      setOpen(false);toast('success','Course edition updated.');
    }catch(e){setError(e);}finally{setBusy(false);}
  }
  return <section className="my-3 text-sm"><button type="button" className="min-h-9 rounded-md border border-line px-3 font-semibold" aria-expanded={open} disabled={busy}
    onClick={()=>{setOpen(!open);setError(undefined);}}>{open?'Close editor':page?'Edit learning material':'Course settings'}</button>
    {open&&(data.error?<ErrorMessage error={data.error}/>:!data.data?<Skeletons label="Opening editor…"/>:
    <form key={data.data.revision} className="mt-3 max-w-2xl rounded-xl border border-line bg-surface p-4" onSubmit={e=>{e.preventDefault();void submit(new FormData(e.currentTarget));}}>
      <fieldset disabled={busy} className="grid gap-3"><legend className="mb-3 font-semibold">{page?'Revise learning material':'Edit your course'}</legend>
      {page?<><label>Apply to<select className={field} value={scope} onChange={e=>{setScope(e.target.value);if(action==='edit'||e.target.value==='assessments')setAction('rewrite');}}>
        <option value="page">This page</option><option value="lesson">This lesson</option><option value="module">This module</option><option value="assessments">Module assessments</option></select></label>
      {scope!=='assessments'&&<label>Change<select value={action} onChange={e=>setAction(e.target.value)} className={field}>
        {scope==='page'&&<option value="edit">Edit text myself</option>}<option value="rewrite">Regenerate</option><option value="simplify">Simplify explanation</option><option value="expand">Expand topic</option>
        <option value="example">Add a worked example</option><option value="practice">Add a practice exercise</option></select></label>}
      {action==='edit'&&<><label>Page title<input className={field} name="title" defaultValue={page.title} required/></label>
        {([['introduction','Introduction',page.text],['example','Worked example',page.example],['takeaway','Key takeaway',page.takeaway]] as const).map(([name,label,value])=><label key={name}>{label}<textarea className={field} name={name} rows={3} defaultValue={value??''} required/></label>)}
        {page.sections?.map((s,i)=><label key={i}>{s.heading}<textarea className={field} name={'section'+i} rows={4} defaultValue={s.body} required/></label>)}</>}</>:
      <><label>Course title<input className={field} name="title" minLength={3} maxLength={160} defaultValue={data.data.title} required/></label>
      <label>Description<textarea className={field} name="description" minLength={10} maxLength={2200} defaultValue={data.data.description} required/></label>
      <div className="grid gap-3 sm:grid-cols-2"><label>Passing score (%)<input className={field} type="number" name="passing" min={1} max={100} required defaultValue={data.data.passing_score}/></label>
      <label>Exam timer (minutes)<input className={field} name="minutes" type="number" min={0} max={240} required defaultValue={data.data.exam_minutes}/><small>Use 0 for an untimed exam.</small></label></div></>}
      <button className={button+' justify-self-start'} disabled={busy}>{busy?'Saving…':page?'Review and save revision':'Save course settings'}</button>
      </fieldset>{busy&&page&&<p role="status" className="mt-2">Reviewing the material and updating affected assessments…</p>}<ErrorMessage error={error}/>
    </form>)}</section>;
}
