import { useEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight, BookOpen, LockKeyhole, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { Skeletons } from './study-components';
import { button, ErrorMessage } from '@/components/live-ui';

export type Publication = Model<'PublishedCourse'>;

export function PublishedCard({course,open}:{course:Publication;open:()=>void}){
  return <article className="relative flex h-full flex-col items-start rounded-xl border border-line bg-surface p-4 hover:border-teal-700 focus-within:outline-2 focus-within:outline-teal-700">
    <p className="flex items-center gap-2 text-xs font-semibold text-teal-800"><BookOpen size={15} aria-hidden="true"/>{course.module_titles.length} modules{course.enrollment?' · Enrolled':''}</p>
    <h3 className="mt-3 font-serif text-2xl leading-tight">{course.title}</h3>
    <p className="my-2 line-clamp-2 text-sm leading-relaxed text-stone-700">{course.description}</p>
    <button aria-haspopup="dialog" aria-label={'View course: '+course.title} onClick={open} className="mt-auto inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-teal-800 after:absolute after:inset-0 after:rounded-xl">View course <ArrowRight size={15}/></button>
  </article>;
}

export function CoursePreview({course,close}:{course:Publication;close:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null);
  const active=useRef(false);
  const {request,session}=useSession();
  const syllabus=usePrivate<Model<'PreviewModule'>[]>('/published-courses/'+encodeURIComponent(course.slug)+'/preview');
  const navigate=useNavigate();
  const cache=useQueryClient();
  const [pending,setPending]=useState(false);
  const [error,setError]=useState<unknown>();
  useEffect(()=>{
    const element=dialog.current!;
    const opener=document.activeElement;
    active.current=true;
    element.showModal();
    return ()=>{active.current=false;element.close();if(opener instanceof HTMLElement && opener.isConnected)opener.focus({preventScroll:true});};
  },[]);
  async function enroll(){
    if(course.enrollment){navigate('/learn/courses/'+course.enrollment);return;}
    setPending(true);setError(undefined);
    try{
      const result=await request<{id:string}>('/published-courses/'+course.slug+'/enroll','POST');
      for(const path of ['/published-courses','/ai-learning/courses']){
        void cache.invalidateQueries({queryKey:['private',session?.user_id,path]});
      }
      if(active.current)navigate('/learn/courses/'+result.id);
    }catch(failure){if(active.current)setError(failure);}
    finally{if(active.current)setPending(false);}
  }
  return <dialog ref={dialog} aria-labelledby="course-preview-title" onCancel={event=>{event.preventDefault();close();}}
    className="m-auto max-h-[88svh] w-[min(38rem,calc(100%-2rem))] overflow-hidden rounded-2xl border border-line bg-surface text-ink shadow-xl backdrop:bg-black/55">
    <div className="flex max-h-[88svh] flex-col"><header className="flex items-start justify-between gap-3 bg-[#16463c] px-5 py-4 text-white">
      <div><p className="mb-1 text-xs font-semibold text-emerald-100">Self-paced course</p><h2 id="course-preview-title" className="font-serif text-3xl leading-tight">{course.title}</h2></div>
      <button autoFocus aria-label="Close course preview" onClick={close} className="grid size-10 shrink-0 place-items-center rounded-lg hover:bg-white/15"><X size={18}/></button></header>
      <div className="min-h-0 overflow-y-auto p-5"><p className="leading-relaxed">{course.description}</p>
        <h3 className="mb-1 mt-5 font-semibold">Course syllabus</h3>
        <p className="mb-3 text-sm text-stone-600">{course.enrollment ? 'Open your course to continue learning.' : 'Preview the lesson titles. Enroll to open the first module.'}</p>
        {syllabus.error ? <ErrorMessage error={syllabus.error}/> : !syllabus.data ? <Skeletons label="Loading syllabus…"/> :
          <ol className="divide-y divide-line border-y border-line">{syllabus.data.map((module,i)=><li key={i}>
            <details><summary className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-sm font-semibold">
              <span className="font-mono text-xs text-stone-600">{String(i+1).padStart(2,'0')}</span>
              <span className="flex-1">{module.title}</span>{!course.enrollment && <LockKeyhole size={15} aria-label="Locked"/>}
            </summary><ul className="mb-3 ml-7 border-l border-line pl-3 text-sm text-stone-700">{[...module.page_titles,'Quiz 1','Quiz 2','Quiz 3','Module exam'].map((title,j)=>
              <li className="py-1" key={j}>{title}</li>)}</ul></details>
          </li>)}</ol>}
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold">{!course.enrollment && <LockKeyhole size={15} aria-label="Locked"/>}Course final examination</p>
        <p className="mt-2 text-sm text-stone-600">Each module includes three quizzes and an exam. Pass each at 75% to unlock the next module. Retakes are unlimited.</p>
      </div><footer className="border-t border-line px-5 py-3"><ErrorMessage error={error}/><button className={button+' w-full gap-2'} disabled={pending} onClick={()=>void enroll()}>{pending?'Enrolling…':course.enrollment?'Open saved course':'Enroll in course'}<ArrowRight size={16}/></button></footer>
    </div></dialog>;
}
