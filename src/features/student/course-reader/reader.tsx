import { ReadingTools } from './reading-tools';
import { useQueryClient } from '@tanstack/react-query';
import { EditionEditor } from './edition-editor';
import { LearningContent } from './learning-page';
import { ReadingStatus } from './reading-status';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, ClipboardCheck } from 'lucide-react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { button, card, ErrorMessage } from '@/components/live-ui';
import { Skeletons } from '../ai/study-components';

export const assessmentName=(index:number)=>index===3?'Module exam':'Quiz '+(index+1);

export function GeneratedLesson() {
  const {courseId='',number='1'}=useParams();
  const base='/learn/courses/'+courseId;
  const path='/ai-learning/courses/'+courseId+'/modules/'+number;
  const query=usePrivate<Model<'LessonView'>>(path);
  const {request,session}=useSession();
  const cache=useQueryClient();
  const [params,setParams]=useSearchParams();
  const lesson=query.data;
  const explicit=params.get('page');
  const desired=explicit && /^\d+$/.test(explicit)?Number(explicit)-1:lesson?.resume_page??0;
  const index=lesson?Math.min(Math.max(0,desired),lesson.topics.length):0;
  const saved = useRef('');
  const writes = useRef(Promise.resolve());
  const [failedVisit, setFailedVisit] = useState('');
  const [retry, setRetry] = useState(0);
  const visit = path + '/' + index;
  const ready = Boolean(lesson && !query.error);
  useEffect(() => {
    if (!ready || saved.current === visit) return;
    saved.current = visit;
    writes.current = writes.current.then(async () => {
      await request(path + '/position', 'PUT', {page: index});
      cache.setQueryData<Model<'LessonView'>>(['private', session?.user_id, path], current => current && ({
        ...current, resume_page: index, topics: current.topics.map((t, i) => i === index ? {...t, completed: true} : t),
      }));
      void cache.invalidateQueries({queryKey: ['private', session?.user_id, '/ai-learning/courses/' + courseId]});
      setFailedVisit(previous => previous === visit ? '' : previous);
    }).catch(() => setFailedVisit(visit));
  }, [ready, visit, retry, index, path, courseId, session?.user_id, request, cache]);
  if (!lesson || query.error) return query.error?<><Link to={base} className="text-teal-800 underline">Course syllabus</Link><ErrorMessage error={query.error}/></>:<Skeletons label="Opening module…" cards={2}/>;
  const pages=[...lesson.topics,{kind:'assessment',title:'Knowledge checks and module exam',text:'',example:null}];
  const page=pages[index];
  const requested=Number(params.get('assessment'));
  if(page.kind==='assessment' && requested>=1 && requested<=4 && Number.isInteger(requested))
    return <Navigate replace to={base+'/modules/'+number+'/assessments/'+requested}/>;
  function select(i:number) {setParams({page:String(i+1)});}
  return <div className="space-y-4"><nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm"><Link to={base} className="text-teal-800 underline">{lesson.course_title}</Link><ChevronRight size={14}/>Module {number}</nav>
    <header className="border-b border-line pb-4"><p className="mb-1 text-sm font-semibold text-teal-800">Module {number}</p><h1 className="font-serif text-3xl leading-tight sm:text-4xl">{lesson.title}</h1></header>
    <ReadingTools courseId={courseId} number={number}/>
    <div className="space-y-4">
      <div className="min-w-0 space-y-3"><article aria-live="polite" className={card}>
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-teal-800">{page.kind==='assessment'?<ClipboardCheck size={16}/>:<BookOpen size={16}/>} {number}.{index} · {page.kind==='assessment'?'Assessment':page.kind==='practice'?'Activity':page.kind==='summary'?'Summary':page.kind==='introduction'?'Introduction':'Topic'}</p>
        <h2 className="mb-4 text-balance font-serif text-3xl">{page.title}</h2>
        {page.kind!=='assessment'?<><LearningContent key={index} page={lesson.topics[index]}/>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600"><span>{Math.max(1,Math.ceil([page.text,page.example,...(lesson.topics[index].sections??[]).map(b=>b.body)].join(' ').split(/\s+/).length/180))} min read</span>
            {failedVisit === visit ? <button type="button" className="min-h-9 rounded px-2 font-semibold text-teal-800" onClick={() => {saved.current='';setRetry(n=>n+1);}}>Retry saving reading progress</button> : <ReadingStatus read={Boolean(lesson.topics[index].completed)}/>}</div>{lesson.topics[index].lesson_title&&<EditionEditor key={index} courseId={courseId} number={number} page={lesson.topics[index]} index={index}/>}</>:
          <><p className="text-sm text-stone-600">Pass all four assessments with at least {lesson.passing_score??75}% each. Retakes are unlimited.</p>
          <nav aria-label="Module assessments" className="my-4 divide-y divide-line border-y border-line">
            {lesson.assessments.map((questions,i)=><Link key={i} to={base+'/modules/'+number+'/assessments/'+(i+1)}
              className="flex min-h-11 items-center justify-between gap-2 py-2 text-sm font-semibold hover:bg-stone-100">
              <span>{assessmentName(i)} <small className="font-normal text-stone-600">· {questions.length} questions</small></span>
              {lesson.completed.includes(i)?<span className="inline-flex items-center gap-1"><Check size={14}/>Passed</span>:<ArrowRight size={15}/>}</Link>)}
          </nav>
          {lesson.recent_attempts.length>0&&<section aria-label="Recent attempts" className="mt-6"><h3 className="font-semibold">Recent attempts</h3><ul className="divide-y divide-stone-200">{lesson.recent_attempts.map(a=><li className="py-2 text-sm" key={a.assessment+'-'+a.attempt_number}>{assessmentName(a.assessment)} · Attempt {a.attempt_number} · {a.score}%<time className="block text-xs text-stone-600" dateTime={a.created_at}>{new Date(a.created_at).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})}</time></li>)}</ul></section>}</>}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
          {index>0?<button onClick={()=>select(index-1)} className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-teal-800"><ArrowLeft size={15}/>{page.kind==='assessment'?'Previous topic':'Previous'}</button>:<Link to={base} className="text-sm font-semibold text-teal-800">Course syllabus</Link>}
          {index<pages.length-1?<button onClick={()=>select(index+1)} className={button+' gap-2'}>{index===pages.length-2?'Open assessments':'Next · '+pages[index+1].title}<ArrowRight size={15}/></button>:
            lesson.completed.length===4?<Link className={button} to={Number(number)<(lesson.module_count??10)?base+'/modules/'+(Number(number)+1):base+'/final'}>{Number(number)<(lesson.module_count??10)?'Start module '+(Number(number)+1):'Open course final'}</Link>:<span className="text-sm text-stone-600">{lesson.completed.length} of 4 passed</span>}
        </div></article>
      </div></div></div>;
}
