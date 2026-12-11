import { CourseAttempt } from './course-attempt';
import { CheckCircle2, GraduationCap } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate } from '@/auth/session';
import { button, card, ErrorMessage, pageTitle } from '@/components/live-ui';
import { Skeletons } from '../ai/study-components';

export function FinalExam() {
  const {courseId}=useParams();
  const path='/ai-learning/courses/'+courseId+'/final';
  const data=usePrivate<Model<'CourseFinal'>>(path);
  return <div className="min-h-svh w-full space-y-4 p-4 sm:p-8"><Link to={'/learn/courses/'+courseId} className="inline-flex min-h-10 items-center font-semibold text-teal-800">Course syllabus</Link>
    {data.error?<ErrorMessage error={data.error}/>:!data.data?<Skeletons label="Loading your course final…"/>:<>
      <header><p className="text-sm text-teal-800">{data.data.title}</p><h1 className={pageTitle}>Course final</h1><p>Apply what you learned across the course. Pass the final to earn your certificate.</p></header>
      {data.data.certified&&<Link className={button+' gap-2'} to={'/learn/courses/'+courseId+'/certificate'}><CheckCircle2 size={16}/>View certificate</Link>}
      <section className={card}><CourseAttempt key={courseId} courseId={courseId!} module={0} assessment={0}/></section>
      {!!data.data.attempts.length&&<section className={card}><h2 className="font-semibold">Recent exam results</h2>{data.data.attempts.map(a=><p key={a.submitted_at} className="py-1 text-sm">{a.score}% · {new Date(a.submitted_at).toLocaleString()}</p>)}</section>}
    </>}</div>;
}
export function CertificatePage() {
  const {courseId}=useParams();
  const result=usePrivate<Model<'Certificate'>>('/ai-learning/courses/'+courseId+'/certificate');
  if(!result.data)return result.error?<ErrorMessage error={result.error}/>:<Skeletons label="Loading certificate…"/>;
  const c=result.data;
  return <div className="mx-auto max-w-3xl space-y-4"><Link className="text-teal-800 underline print:hidden" to={'/learn/courses/'+courseId}>Course syllabus</Link>
    <article className="rounded-2xl border-2 border-teal-700 bg-surface p-8 text-center sm:p-14"><GraduationCap size={42} aria-hidden="true" className="mx-auto mb-4 text-teal-700"/>
      <p className="text-sm font-semibold">AI EduDtro</p><h1 className="mt-3 font-serif text-4xl">Certificate of completion</h1><p className="mt-8 text-2xl font-semibold">{c.learner_name}</p>
      <p className="mt-2">Completed all modules and passed the course final in</p><p className="my-4 font-serif text-3xl">{c.course_title}</p>
      <time dateTime={c.earned_at}>{new Date(c.earned_at).toLocaleDateString(undefined,{dateStyle:'long'})}</time></article>
    <button className={button+' print:hidden'} onClick={()=>window.print()}>Print certificate</button></div>;
}
