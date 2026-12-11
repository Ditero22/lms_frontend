import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useSession } from '@/auth/session';
import { button, ErrorMessage } from '@/components/live-ui';
import { QuestionPlayer, QuestionText } from '@/components/question-player';
import type { Answer, AnswerMode } from '@/components/objective-answer';
import { Skeletons } from '../ai/study-components';

type Detail = {prompt:string; correct:boolean; solution:string; explanation:string; module:number; page:number; topic:string};
type Run = {
  id:string; questions:{prompt:string;options:string[];mode:AnswerMode;left:string[]}[];
  answers:Record<number,Answer>; flags:number[]; passing_score:number; deadline:number|null; remaining_seconds:number|null;
  history:{id:string;score:number;submitted_at:string}[];
  result:null|{score:number;passed:boolean;details:Detail[];topics:Record<string,{correct:number;total:number}>};
};

function responseText(run:Run,index:number) {
  const value=run.answers[index];
  const item=run.questions[index];
  if(value===undefined || value===null)return 'Unanswered';
  if(typeof value==='string')return value;
  if(typeof value==='number')return item.options[value];
  if(item.mode==='matching')return item.left.map((term,i)=>term+' → '+(item.options[value[i]]??'Unanswered')).join(', ');
  return value.map(n=>item.options[n]).join(', ');
}

export function CourseAttempt({courseId,module,assessment}:{courseId:string;module:number;assessment:number}) {
  const base='/ai-learning/courses/'+courseId+'/runs';
  const start=base+'/start/'+module+'/'+assessment;
  const {request,session}=useSession();
  const latest=useRef(request);
  latest.current=request;
  const cache=useQueryClient();
  const [run,setRun]=useState<Run>();
  const [error,setError]=useState<unknown>();
  const [busy,setBusy]=useState(false);
  const [remaining,setRemaining]=useState<number|null>(null);
  const [reload,setReload]=useState(0);
  useEffect(()=>{
    let active=true;
    latest.current<Run>(start,'POST',{}).then(value=>{if(active){setRun(value);setError(undefined);}}).catch(e=>{if(active)setError(e);});
    return ()=>{active=false;};
  },[start,reload]);
  const result=run?.result;
  useEffect(()=>{
    if(result)void cache.invalidateQueries({queryKey:['private',session?.user_id]});
  },[result,cache,session?.user_id]);
  useEffect(()=>{
    if(run?.remaining_seconds==null || result){setRemaining(null);return;}
    const expiresAt=performance.now()+run.remaining_seconds*1000;
    const update=()=>setRemaining(Math.max(0,(expiresAt-performance.now())/1000));
    update();
    const tick=window.setInterval(update,500);
    return ()=>window.clearInterval(tick);
  },[run?.id,run?.remaining_seconds,result]);
  const expired=remaining===0 && !!run?.deadline;
  useEffect(()=>{
    if(!expired || result || !run)return;
    let active=true;
    latest.current<Run>(base+'/'+run.id,'GET').then(value=>{if(active)setRun(value);}).catch(e=>{if(active)setError(e);});
    return ()=>{active=false;};
  },[expired,base,run?.id,result,reload]);
  async function open(path:string,method:string,body?:object){
    setBusy(true);
    try{setRun(await request<Run>(path,method,body));setError(undefined);}catch(e){setError(e);}finally{setBusy(false);}
  }
  if(!run)return error?<><ErrorMessage error={error}/><button className={button} onClick={()=>setReload(n=>n+1)}>Retry</button></>:<Skeletons label="Preparing your attempt…"/>;
  const path=base+'/'+run.id;
  async function save(payload:object){
    const receipt=await request<{finished:boolean}>(path,'PATCH',payload);
    if(receipt.finished)setRun(await request<Run>(path,'GET'));
  }
  return <div className="min-w-0 space-y-4 py-4">
    <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-stone-600"><span>{run.questions.length} questions · Pass at {run.passing_score}%</span>
      {remaining!==null&&!result&&<span>Time remaining {Math.ceil(remaining/60)} min</span>}</div>
    <ErrorMessage error={error}/>
    {result?<><h2 className="font-serif text-3xl">{result.passed?'Passed':'Attempt complete'} · {result.score}%</h2>
      <ul className="divide-y divide-line">{Object.entries(result.topics).map(([topic,v])=><li key={topic} className="flex justify-between gap-2 py-1 text-sm">{topic}<strong>{v.correct} / {v.total}</strong></li>)}</ul>
      <button className={button} disabled={busy} onClick={()=>void open(start,'POST',{retake:true})}>Retake</button>
      <details><summary className="cursor-pointer py-2 font-semibold">Review answers and explanations</summary><ol className="space-y-4">{result.details.map((d,i)=><li key={i}>
        <p className="text-sm font-semibold text-teal-800">{i+1} · {d.correct?'Correct':'Review'}</p><p><QuestionText text={d.prompt}/></p><dl className="mt-2 grid gap-2 text-sm"><div><dt className="font-semibold">Your answer</dt><dd>{responseText(run,i)}</dd></div>
          {!d.correct&&<div><dt className="font-semibold">Correct answer</dt><dd>{d.solution}</dd></div>}
          {d.explanation&&<div><dt className="font-semibold">Explanation</dt><dd>{d.explanation}</dd></div>}</dl>
        {!d.correct&&d.module>0&&<Link className="text-sm font-semibold text-teal-800" to={'/learn/courses/'+courseId+'/modules/'+d.module+'?page='+d.page}>Review lesson →</Link>}</li>)}</ol></details>
      {run.history.length>0&&<section><h3 className="font-semibold">Attempt history</h3>{run.history.map((h,i)=><button className="block py-1 text-sm" key={h.id} disabled={busy||h.id===run.id} onClick={()=>void open(base+'/'+h.id,'GET')}>
        Attempt {run.history.length-i} · {h.score}% · {new Date(h.submitted_at).toLocaleString()}</button>)}</section>}</>:
      expired?<p role="status">Time is up. Retrieving your result. <button onClick={()=>setReload(n=>n+1)}>Refresh result</button></p>:
      <QuestionPlayer key={run.id} questions={run.questions} flags={run.flags} confirmSubmission sidePanel
        drafted={Object.fromEntries(Object.entries(run.answers).map(([k,v])=>[k,Array.isArray(v)?v.map(n=>n??-1):v]))}
        saveAnswer={(index,answer)=>save(run.questions[index].mode==='matching'&&Array.isArray(answer)?{index,pairs:answer.map(n=>n<0?null:n)}:{index,answer})}
        onFlag={async index=>{const flagged=!run.flags.includes(index);await save({index,flagged});setRun(prev=>prev&&({...prev,flags:flagged?[...new Set([...prev.flags,index])]:prev.flags.filter(n=>n!==index)}));}}
        onSubmit={async answers=>setRun(await request<Run>(path+'/submit','POST',{answers}))}/>}
  </div>;
}
