import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CourseAttempt } from './course-attempt';
import { useEffect, useRef } from 'react';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { ErrorMessage } from '@/components/live-ui';
import { Skeletons } from '../ai/study-components';
import { assessmentName } from './reader';

export function ModuleAssessment(){
  const {courseId,number,assessment}=useParams();
  const index=Number(assessment)-1;
  const course='/ai-learning/courses/'+courseId;
  const module=course+'/modules/'+number;
  const back='/learn/courses/'+courseId+'/modules/'+number;
  const lesson=usePrivate<Model<'LessonView'>>(module);
  const {request}=useSession();
  const content=lesson.data;
  const group=content?.assessments[index];
  const titleRef=useRef<HTMLHeadingElement>(null);
  const available=Boolean(group);
  useEffect(()=>{
    if(available){
      window.scrollTo(0,0);
      titleRef.current?.focus({preventScroll:true});
    }
  },[module,index,available]);
  const recorded=useRef('');
  useEffect(()=>{
    if(!content || !group || recorded.current===module || content.resume_page===content.topics.length)return;
    recorded.current=module;
    void request(module+'/position','PUT',{page:content.topics.length}).then(()=>lesson.refetch()).catch(()=>{recorded.current='';});
  },[content,group,module,request,lesson.refetch]);
  const returnTo=back+(content?'?page='+(content.topics.length+1):'');
  return <div className="flex min-h-svh w-full flex-col bg-canvas">
    <Link className="inline-flex min-h-11 self-start items-center gap-2 px-4 text-sm font-semibold text-teal-800 sm:px-8" to={returnTo}><ArrowLeft size={16}/>Back to module</Link>
    {lesson.error?<ErrorMessage error={lesson.error}/>:!content?<Skeletons label="Opening assessment…"/>:!group?<p role="alert">This assessment is unavailable.</p>:<>
      <header className="border-y border-line bg-surface px-4 py-4 sm:px-8"><p className="text-sm text-stone-600">{content.course_title} · Module {number}</p><h1 ref={titleRef} tabIndex={-1} className="mt-1 font-serif text-4xl focus:outline-none">{assessmentName(index)}</h1>
        <p className="mt-2 text-sm text-stone-600">{content.title} · Unlimited retakes</p></header>
      <section key={module+'/'+index} aria-label={assessmentName(index)} className="min-w-0 flex-1 px-4 pb-4 sm:px-8 sm:pb-6">
        <CourseAttempt courseId={courseId!} module={Number(number)} assessment={index}/>
      </section>
      {content.completed.includes(index) && <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-teal-800"
        to={index<3?back+'/assessments/'+(index+2):returnTo}>{index<3?'Continue to '+assessmentName(index+1):'Review module progress'}<ArrowRight size={16}/></Link>}
    </>}
  </div>;
}
