import { useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { FileDown } from 'lucide-react';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { button, card, ErrorMessage } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

const compactField='mt-1 block h-9 w-full min-w-0 rounded-md border border-line bg-canvas px-2.5 text-base font-normal text-ink sm:text-sm';
const endpoint='/workspace/link-guides';
type Guide=Model<'GuideCard'>;

export function SavedGuides(){
  const guides=usePrivate<Guide[]>(endpoint);
  return <section className={card}><h2 className="mb-3 font-serif text-2xl">Saved reading guides</h2>
    {guides.error?<ErrorMessage error={guides.error}/>:!guides.data?<Skeletons label="Opening reading guides…"/>:
      guides.data.length?<ul className="divide-y divide-line">{guides.data.map(guide=><li key={guide.id} className="py-3">
        <p className="text-xs capitalize text-stone-600">{guide.kind} · {guide.url.startsWith('Course ')?guide.url:new URL(guide.url).hostname}</p>
        <a href={'/api/v1'+endpoint+'/'+guide.id+'/pdf'} download className="mt-1 inline-flex items-baseline gap-2 font-semibold text-teal-800 hover:underline">
          <FileDown aria-hidden="true" size={16} className="shrink-0 self-start"/><span>{guide.title} <small>PDF</small></span></a>
      </li>)}</ul>:<p className="text-sm text-stone-600">Your summaries and reviewers will appear here as PDFs.</p>}
  </section>;
}

export function LinkReviewer(){
  const [params]=useSearchParams();
  const courseCode=params.get('course') ?? '';
  const [source,setSource]=useState<'course'|'link'>('course');
  const courses=usePrivate<{code:string;title:string}[]>(endpoint+'/course-sources',source==='course');
  const [busy,setBusy]=useState(false);
  const {request,session}=useSession();
  const cache=useQueryClient();
  const toast=useToast();
  async function generate(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const input=Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    try {
      await request<Guide>(source==='course'?endpoint+'/from-course':endpoint,'POST',input);
      await cache.invalidateQueries({queryKey:['private',session?.user_id,endpoint]});
      toast('success','Your reading guide is ready to download.');
    } catch { /* The session client reports errors and keeps the source in the form. */ }
    finally {setBusy(false);}
  }
  return <div className="space-y-4"><header><h2 className="font-serif text-2xl">Create a reading guide</h2>
    <p>Use unlocked course readings or a public article to build a PDF.</p></header>
    <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(15rem,1fr)]">
      <form onSubmit={generate} className="min-w-0 rounded-xl border border-line bg-surface p-4"><fieldset disabled={busy} className="min-w-0 space-y-3">
        <div role="group" aria-label="Guide source" className="flex gap-2">{(['course','link'] as const).map(value=><button key={value} type="button" aria-pressed={source===value} className="min-h-10 rounded-md border border-line px-3 text-sm aria-pressed:bg-[#194d40] aria-pressed:text-white" onClick={()=>setSource(value)}>{value==='course'?'Course ID':'Article link'}</button>)}</div>
        {source==='course'?courses.error?<ErrorMessage error={courses.error}/>:!courses.data?<Skeletons label="Loading course IDs…"/>:courses.data.length?<label className="block text-sm font-semibold">Course ID<input required list="guide-courses" name="code" defaultValue={courseCode} className={compactField} placeholder="Choose or enter a course ID"/><datalist id="guide-courses">{courses.data.map(c=><option key={c.code} value={c.code}>{c.title}</option>)}</datalist></label>:<p>Enroll in a course to use its readings.</p>:<><label className="block max-w-sm text-sm font-semibold">Article link<input type="url" name="url" required aria-describedby="article-guidance" className={compactField} placeholder="https://…" /></label>
        <p id="article-guidance" className="text-xs leading-relaxed text-stone-600">Public article or text page · up to 100,000 characters</p></>}
        <div className="flex flex-wrap items-end gap-x-3 gap-y-2"><label className="w-44 max-w-full text-sm font-semibold">Reading format<select defaultValue={courseCode ? 'reviewer' : 'summary'} name="kind" className={compactField}><option value="summary">Summary</option><option value="reviewer">Study reviewer</option></select></label>
        <button disabled={source==='course' && !courses.data?.length} className={button}>{busy?'Preparing guide…':'Generate PDF guide'}</button></div>
      </fieldset>{busy&&<div className="mt-3"><Skeletons label="Reading the article and writing your guide…"/></div>}</form>
      <SavedGuides/>
    </div>
  </div>;
}
