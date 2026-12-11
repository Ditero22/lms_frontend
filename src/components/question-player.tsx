import { ObjectiveAnswer, answered as hasAnswer, type Answer, type AnswerMode } from './objective-answer';
import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flag } from 'lucide-react';
import { button, ErrorMessage } from './live-ui';

type Question = {prompt:string; options:readonly string[]; left?:readonly string[]; level?:string; skill?:string; mode?:AnswerMode};
type Feedback = {chosen:number; correct:number; explanation:string};

export function QuestionText({text}:{text:string}) {
  return <>{text.split(/(```[\w.+-]*\n[\s\S]*?```)/g).map((part,i)=>part.startsWith('```')&&part.endsWith('```')
    ? <code key={i} className="my-2 block max-w-full overflow-x-auto whitespace-pre rounded-md bg-[#163b35] p-3 font-mono text-sm font-normal leading-relaxed text-white">{part.replace(/^```[\w.+-]*\n/,'').slice(0,-3).trimEnd()}</code>
    : <span key={i} className="whitespace-pre-wrap">{part}</span>)}</>;
}

export function QuestionProgress({count,current,answers,onJump,disabled=false,numbered=false,flags=[],sidePanel=false}:{
  count:number;current:number;answers:Record<number,Answer>;onJump:(index:number)=>void;disabled?:boolean;numbered?:boolean;flags?:number[];sidePanel?:boolean
}) {
  const answered = Object.values(answers).filter(hasAnswer).length;
  return <aside aria-label="Assessment progress" className={'flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-line pb-2 text-xs '+(sidePanel?'lg:sticky lg:top-4 lg:col-start-2 lg:row-start-1 lg:grid lg:gap-3 lg:rounded-lg lg:border lg:bg-stone-100 lg:p-3':'')}>
    {sidePanel&&<h3 className="hidden text-sm font-semibold lg:block">Attempt progress</h3>}
    <p className="font-semibold tabular-nums">{answered} of {count} answered</p>
    {numbered && count<=8 ? <div aria-label="Jump to question" role="group" className="ml-auto flex flex-wrap gap-1">
      {Array.from({length:count},(_,i)=><button key={i} type="button" disabled={disabled} onClick={()=>onJump(i)} aria-current={current===i?'step':undefined}
        aria-label={'Question '+(i+1)+', '+(hasAnswer(answers[i])?'answered':'unanswered')} className={'grid size-8 place-items-center rounded-md border font-semibold aria-[current=step]:border-[#194d40] aria-[current=step]:bg-[#194d40] aria-[current=step]:text-white '+(hasAnswer(answers[i])?'border-teal-700 text-teal-800':'border-line')}>{i+1}</button>)}</div> : <><div role="progressbar" aria-label="Questions answered" aria-valuemin={0} aria-valuemax={count} aria-valuenow={answered}
      className={'h-1.5 min-w-10 flex-1 overflow-hidden rounded-full bg-stone-200 '+(sidePanel?'lg:w-full':'')}>
      <div className="h-full rounded-full bg-teal-700 motion-safe:transition-[width]" style={{width:(count?100*answered/count:0)+'%'}}/></div>
    <label><span className={sidePanel?"sr-only lg:not-sr-only lg:mb-1 lg:block":"sr-only"}>Jump to question</span>
      <select className="max-w-full rounded border border-line bg-surface px-2 py-1 text-ink" value={current} disabled={disabled} onChange={e=>onJump(Number(e.target.value))}>
        {Array.from({length:count},(_,i)=><option key={i} value={i}>{i+1} · {!hasAnswer(answers[i])?'Unanswered':'Answered'}{flags.includes(i)?' · Flagged':''}</option>)}
      </select></label></>}
    {sidePanel&&flags.length>0&&<div className="hidden flex-wrap items-center gap-1 lg:flex"><span className="w-full">Flagged questions</span>{flags.map(i=><button type="button" key={i} disabled={disabled} aria-label={'Review flagged question '+(i+1)} className="min-h-8 min-w-8 rounded border border-line bg-surface font-semibold" onClick={()=>onJump(i)}>{i+1}</button>)}</div>}
  </aside>;
}

export function QuestionPlayer({questions,drafted={},feedback,readOnly=false,saveAnswer,onSubmit,numberedNavigation=false,submitLabel='Submit answers',flags=[],onFlag,confirmSubmission=false,sidePanel=false}:{
  questions:readonly Question[]; drafted?:Record<number,Answer>;feedback?:readonly Feedback[];readOnly?:boolean;
  saveAnswer?:(index:number,choice:Answer|null)=>Promise<void>;onSubmit?:(answers:Answer[])=>Promise<void>;flags?:number[];onFlag?:(index:number)=>Promise<void>;sidePanel?:boolean;confirmSubmission?:boolean;submitLabel?:string;numberedNavigation?:boolean
}) {
  const [confirm,setConfirm]=useState(false);
  const pending=useRef(Promise.resolve());
  const [saving,setSaving]=useState(false);
  const version=useRef(0);
  const latestDraft=useRef(new Map<number,number>());
  const [index,setIndex]=useState(0);
  const [choices,setChoices]=useState(drafted);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState<unknown>();
  const heading=useRef<HTMLHeadingElement>(null);
  const answers:Record<number,Answer>=feedback?Object.fromEntries(feedback.map((v,i)=>[i,v.chosen])):choices;
  const locked=readOnly || !!feedback;
  const question=questions[index];
  const review=feedback?.[index];
  const firstUnanswered=questions.findIndex((_,i)=>!hasAnswer(answers[i]));
  const remaining=questions.length-Object.values(answers).filter(hasAnswer).length;
  function jump(i:number) {
    setConfirm(false);setIndex(i);
    requestAnimationFrame(()=>heading.current?.focus());
  }
  function choose(choice:Answer) {
    if(locked || busy)return;
    setError(undefined);
    setConfirm(false);setChoices(previous=>({...previous,[index]:choice}));
    if(saveAnswer){
      const revision=++version.current;
      latestDraft.current.set(index,revision);
      setSaving(true);
      pending.current=pending.current.catch(()=>{}).then(async()=>{
        if(latestDraft.current.get(index)===revision)await saveAnswer(index,question.mode==='matching' || hasAnswer(choice)?choice:null);
      });
      void pending.current.catch(error=>{
        if(latestDraft.current.get(index)===revision)setError(error);
      }).finally(()=>{if(revision===version.current)setSaving(false);});
    }
  }
  async function finish(){
    if(!onSubmit || busy || locked)return;
    setBusy(true);setError(undefined);
    try {await pending.current.catch(()=>{});await onSubmit(questions.map((_,i)=>answers[i]));}catch(e){setError(e);}finally{setBusy(false);}
  }
  if(!question)return <p>No questions are available.</p>;
  return <div className={'grid min-w-0 items-start gap-4 '+(sidePanel?'lg:grid-cols-[minmax(0,1fr)_12rem] lg:gap-6':'')}>
    <QuestionProgress sidePanel={sidePanel} flags={flags} numbered={numberedNavigation} count={questions.length} current={index} answers={answers} onJump={jump} disabled={busy}/>
    <div className={sidePanel?"min-w-0 rounded-xl border border-line bg-surface p-4 sm:p-6 lg:col-start-1 lg:row-start-1":"min-w-0"}><div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-teal-800">Question {index+1} of {questions.length}{question.skill || question.level?' · '+(question.skill || question.level):''}</p>
      {onFlag && <button type="button" disabled={busy} aria-pressed={flags.includes(index)} aria-label={flags.includes(index)?'Flagged for review':'Flag for review'}
        className="inline-flex min-h-8 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-stone-600 hover:bg-stone-100 aria-pressed:bg-stone-100 aria-pressed:text-teal-800" onClick={()=>void onFlag(index).catch(setError)}>
        <Flag size={14} aria-hidden="true" fill={flags.includes(index)?'currentColor':'none'}/>{flags.includes(index)?'Flagged':'Flag'}</button>}</div>
      <h3 ref={heading} tabIndex={-1} className="mb-4 whitespace-pre-line break-words text-lg font-semibold leading-snug focus:outline-none sm:text-xl"><QuestionText text={question.prompt}/></h3>
      <ObjectiveAnswer left={question.left} mode={question.mode} options={question.options} label={question.prompt} value={answers[index]} onChange={choose} disabled={busy||locked}/>
      {review && <p className="mt-3 rounded-lg bg-stone-100 p-3 text-sm"><strong>{review.correct===review.chosen?'Correct.':'Correct answer: '+question.options[review.correct]+'.'}</strong> {review.explanation}</p>}
      <ErrorMessage error={error}/>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <button type="button" className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold disabled:opacity-40" disabled={!index || busy} onClick={()=>jump(index-1)}><ArrowLeft size={16}/>Previous</button>
        {index<questions.length-1?<button type="button" className={button+' gap-1'} disabled={busy} onClick={()=>jump(index+1)}>Next question<ArrowRight size={16}/></button>:
        !locked && firstUnanswered===index && remaining===1 ? <span role="status" className="text-sm text-stone-600">Choose an answer to finish.</span> :
        !locked && firstUnanswered>=0 ? <button type="button" className={button} disabled={busy} onClick={()=>jump(firstUnanswered)}>Go to first unanswered ({remaining})</button> :
        !locked && <button type="button" className={button} disabled={busy||saving} onClick={()=>confirmSubmission?setConfirm(true):void finish()}>{busy?'Saving…':submitLabel}</button>}
      </div>
      {confirm&&<section aria-label="Confirm submission" className="mt-3 rounded-lg border border-line p-3"><h4 className="font-semibold">Submit this attempt?</h4><p className="my-2 text-sm">{questions.length} answered · {flags.length} flagged for review</p>
        <button type="button" className={button} disabled={busy} onClick={()=>void finish()}>Confirm submission</button> <button type="button" disabled={busy} onClick={()=>setConfirm(false)}>Keep reviewing</button></section>}
      {saveAnswer&&saving&&<small role="status">Saving answer…</small>}</div>
  </div>;
}
