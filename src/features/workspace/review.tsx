import { useState, type FormEvent } from 'react';
import type { Model } from '@/api/client';
import { useSession } from '@/auth/session';
import { button, card, field } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

export function RoadmapReview({roadmap,refresh}:{roadmap:Model<'SavedRoadmap'>;refresh:()=>Promise<unknown>}) {
  const {request}=useSession();
  const toast=useToast();
  const [busy,setBusy]=useState('');
  async function decide(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const action=((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement).value;
    const form=new FormData(event.currentTarget);
    const plan={title:form.get('title'),description:form.get('description'),courses:roadmap.courses.map((_,i)=>({title:form.get('title'+i),description:form.get('description'+i)}))};
    setBusy(action);
    try {
      await request('/ai-learning/roadmaps/'+roadmap.id+'/review','PUT',{action,revision:roadmap.revision,plan:['approve','save'].includes(action)?plan:undefined});
      await refresh();
      toast('success',action==='approve'?'Roadmap approved. Choose your first course.':action==='reject'?'Roadmap declined.':action==='save'?'Draft saved.':'Revised roadmap ready.');
    } catch { /* Preserve the draft on error. */ }
    finally {setBusy('');}
  }
  return <form onSubmit={decide} className={card}><fieldset disabled={!!busy} className="grid gap-4"><h2 className="font-serif text-2xl">{roadmap.status==='rejected'?'Declined roadmap':'Review your roadmap'}</h2>
    <label>Roadmap title<input name="title" className={field} minLength={3} maxLength={150} required defaultValue={roadmap.title}/></label>
    <label>Learning outcomes<textarea name="description" className={field} minLength={40} maxLength={1800} required defaultValue={roadmap.description}/></label>
    {roadmap.courses.map((c,i)=><details key={i} open className="border-t border-stone-200 py-2"><summary className="cursor-pointer font-semibold">Course {i+1}</summary>
      <div className="mt-2 grid gap-2"><label>Course title<input name={'title'+i} className={field} minLength={3} maxLength={150} required defaultValue={c.title}/></label>
      <label>Course description<textarea name={'description'+i} className={field} minLength={40} maxLength={1800} required defaultValue={c.description}/></label></div></details>)}
    <div className="flex flex-wrap gap-3">{[['approve','Approve roadmap'],['save','Save draft'],['regenerate','Regenerate'],['reject','Decline']].map(([v,label])=><button key={v} value={v} formNoValidate={['reject','regenerate'].includes(v)} className={v==='approve'?button:'min-h-10 px-2 font-semibold text-teal-800 underline'}>{label}</button>)}</div>
    {busy==='regenerate' && <Skeletons label="Revising your roadmap…" cards={2}/>}</fieldset></form>;
}
