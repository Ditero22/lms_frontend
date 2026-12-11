import { LearningDialog } from '@/components/learning-dialog';
import { Check, LockKeyhole, ArrowRight } from 'lucide-react';
import { ModuleMeter } from '@/components/course-surface';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, ErrorMessage } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

export function Expertise() {
  const [params,setParams]=useSearchParams();
  const enrollments=usePrivate<{id:string;title:string;completed_modules:number;total_modules:number}[]>('/ai-learning/courses');
  const selected=enrollments.data?.find(c=>c.id===params.get('course'))??enrollments.data?.[0];
  const outline=usePrivate<Model<'CourseOutline'>>('/ai-learning/courses/'+selected?.id,Boolean(selected));
  const modules=outline.data?.modules;
  const skills=usePrivate<Model<'SkillEvidence'>[]>('/workspace/evidence');
  const reviews=usePrivate<Model<'ReviewCard'>[]>('/workspace/reviews');
  const {request}=useSession();
  const toast=useToast();
  const [revealed,setRevealed]=useState('');
  const [busy,setBusy]=useState(false);
  const current=reviews.data?.[0];
  async function rate(id:string,difficulty:string) {
    setBusy(true);
    try {const result=await request<Model<'ReviewCard'>>('/workspace/reviews/'+id,'POST',{difficulty});await reviews.refetch();setRevealed('');toast('success','Next review: '+result.due);}
    catch { /* Shared request errors. */ } finally {setBusy(false);}
  }
  const [dialog,setDialog]=useState<'library'|'course'|'skills'|'reviews'|null>(params.has('course')?'course':null);
  const [table,setTable]=useState(false);
  const complete=modules?.filter(m=>m.complete).length ?? 0;
  const panel='rounded-xl border border-line bg-surface px-4 py-3 sm:px-5';
  function openCourse(id:string){setParams({course:id},{replace:true});setDialog('course');}
  function closeDialog(){setDialog(null);setParams({}, {replace:true});}
  return <div className="space-y-4">
    <button type="button" aria-haspopup="dialog" onClick={()=>setDialog('library')} className="flex w-full max-w-xl items-center justify-between gap-4 rounded-xl border border-line bg-surface p-5 text-left hover:border-teal-700">
      <span><strong className="block font-serif text-2xl">Course progress</strong><span className="text-sm text-stone-600">Browse your courses and module results</span></span><ArrowRight size={20}/></button>
    {dialog==='library' && <LearningDialog title="Course progress" close={closeDialog}>
    <div role="group" aria-label="Course layout" className="flex gap-1 rounded-lg border border-line bg-surface p-1">{['Cards','Table'].map((label,i)=><button key={label} aria-pressed={table===Boolean(i)} className="min-h-9 rounded-md px-3 text-sm font-semibold aria-pressed:bg-[#194d40] aria-pressed:text-white" onClick={()=>setTable(Boolean(i))}>{label}</button>)}</div>
    {enrollments.error?<ErrorMessage error={enrollments.error}/>:!enrollments.data?<Skeletons label="Loading courses…"/>:!enrollments.data.length?<Link to="/learn" className={button}>Explore courses</Link>:table?
    <div className="overflow-x-auto rounded-xl border border-line bg-surface"><table className="w-full text-left text-sm"><thead className="bg-stone-100"><tr><th className="p-3">Course</th><th className="p-3">Modules completed</th></tr></thead><tbody>{enrollments.data.map(c=><tr key={c.id} className="border-t border-line"><td className="p-3"><button onClick={()=>openCourse(c.id)} className="min-h-9 text-left font-semibold text-teal-800">{c.title}</button></td><td className="p-3 tabular-nums">{c.completed_modules} / {c.total_modules}</td></tr>)}</tbody></table></div>:
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{enrollments.data.map(c=><button key={c.id} aria-haspopup="dialog" onClick={()=>openCourse(c.id)} className={panel+' grid content-between gap-3 text-left hover:border-teal-700'}><strong className="font-serif text-xl">{c.title}</strong><span className="text-sm">{c.completed_modules} / {c.total_modules} modules</span><ModuleMeter title={c.title} done={c.completed_modules} total={c.total_modules||1}/><span className="text-sm font-semibold text-teal-800">View module progress →</span></button>)}</div>}
    </LearningDialog>}
    <div className="flex flex-wrap gap-2"><button className={button} onClick={()=>setDialog('skills')}>View skill evidence</button>{(reviews.isPending||reviews.error||current)&&<button className="min-h-10 rounded-md border border-line bg-surface px-3 text-sm font-semibold" onClick={()=>setDialog('reviews')}>Due for review{reviews.data?' · '+reviews.data.length:''}</button>}</div>
    {dialog==='course' && selected && <LearningDialog title={selected.title} close={closeDialog}>
      <button className="mr-4 min-h-9 text-sm font-semibold" onClick={()=>setDialog('library')}>All courses</button><Link className="font-semibold text-teal-800" to={'/learn/courses/'+selected.id}>Open syllabus <ArrowRight className="inline" size={14}/></Link>
      {outline.error?<ErrorMessage error={outline.error}/>:!modules?<Skeletons label="Loading course progress…"/>:<>
        <div className="mx-4 mt-2 max-w-md sm:mx-5"><p className="mb-2 text-sm text-stone-600">{complete} of {modules.length} modules complete · {modules.reduce((sum,m)=>sum+m.assessments_passed,0)} of {modules.length*4} assessments passed</p>
          <ModuleMeter title={selected.title} done={complete} total={modules.length || 1}/></div>
        <ol aria-label="Module progress" className="grid gap-x-6 px-4 py-3 sm:grid-cols-2 sm:px-5">{modules.map(m=><li key={m.number} className="flex min-w-0 items-start gap-2.5 border-t border-line py-2.5">
          <span className={'grid size-7 shrink-0 place-items-center rounded-md text-xs font-semibold tabular-nums '+(m.locked?'bg-stone-100 text-stone-600':'bg-[#194d40] text-white')}>{String(m.number).padStart(2,'0')}</span>
          <div className="min-w-0"><h3 className="text-sm font-semibold leading-snug">{m.locked?m.title:<Link to={'/learn/courses/'+selected.id+'/modules/'+m.number} className="text-teal-800 hover:underline">{m.title}</Link>}</h3>
            <span className="mt-0.5 flex items-center gap-1 text-xs text-stone-600">{m.locked?<LockKeyhole size={11}/>:m.complete?<Check size={12}/>:null}{m.complete?'Completed':m.locked?'Locked':'Available'} · {m.assessments_passed}/4 passed</span></div>
        </li>)}</ol>
      </>}
    </LearningDialog>}
    {dialog==='reviews' && <LearningDialog title="Due for review" close={closeDialog}>
      {reviews.error?<ErrorMessage error={reviews.error}/>:reviews.isPending?<Skeletons label="Loading reviews…"/>:current?<div className="mt-4 space-y-3">
        <p className="text-sm font-semibold text-teal-800">{current.skill}</p><p className="text-lg">{current.prompt}</p>
        {revealed!==current.id?<button className={button} onClick={()=>setRevealed(current.id)}>Reveal answer</button>:<>
          <p><strong>{current.answer}</strong> {current.explanation}</p><p className="text-sm">How easily could you recall this?</p>
          <div className="flex flex-wrap gap-2">{['difficult','moderate','easy'].map(d=><button disabled={busy} key={d} className={button+' capitalize'} onClick={()=>void rate(current.id,d)}>{d}</button>)}</div></>}
      </div>:<p>You’re caught up.</p>}</LearningDialog>}
    {dialog==='skills' && <LearningDialog title="Skill evidence" close={closeDialog}>
      <div className="flex flex-wrap items-center justify-between gap-2"><Link to="/learn/study/skills" className="inline-flex min-h-9 items-center rounded-md border border-line px-3 text-sm font-semibold text-teal-800">Practice by skill</Link></div>
      <p className="my-2 text-sm text-stone-600">Answer two different questions in a skill across two days to see your accuracy.</p>
      {skills.error?<ErrorMessage error={skills.error}/>:skills.isPending?<Skeletons label="Loading skill evidence…"/>:skills.data?.length?<ul className="divide-y divide-stone-200">{skills.data.map(s=><li key={s.skill} className="py-3"><strong>{s.skill}</strong><p className="text-sm">{s.correct} of {s.attempts} correct · {s.days} study days</p>{s.accuracy===null?<span className="text-sm text-stone-600">Insufficient evidence for a proficiency estimate</span>:<><span className="text-sm">{s.accuracy}% assessment accuracy</span><progress className="block w-full accent-teal-700" aria-label={s.skill+' accuracy'} value={s.accuracy} max={100}/></>}</li>)}</ul>:
      null}</LearningDialog>}</div>;
}
