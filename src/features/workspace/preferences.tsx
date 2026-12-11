import { useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, card, field, ErrorMessage, pageTitle } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

function Choice({label,name,value,options}:{label:string;name:string;value:string;options:string[]}) {
  return <label className="text-sm font-semibold">{label}<select className={field} name={name} defaultValue={value}>{options.map(o=><option key={o} value={o}>{o[0].toUpperCase()+o.slice(1)}</option>)}</select></label>;
}
export function PreferencesPage({planning=false}:{planning?:boolean}) {
  const prefs=usePrivate<Model<'Preferences'>>('/workspace/preferences');
  const {request,session}=useSession();
  const navigate=useNavigate();
  const cache=useQueryClient();
  const [params]=useSearchParams();
  const [busy,setBusy]=useState(false);
  const toast=useToast();
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const values=Object.fromEntries(form);
    const payload={...prefs.data,...values,topic:undefined,reminders:planning?prefs.data?.reminders:form.getAll('reminders'),languages:String(values.languages).split(',').map(s=>s.trim()).filter(Boolean),daily_minutes:Number(values.daily_minutes)};
    setBusy(true);
    try {
      const saved=await request<Model<'Preferences'>>('/workspace/preferences','PUT',payload);
      cache.setQueryData(['private',session?.user_id,'/workspace/preferences'],saved);
      if (planning) {
        const plan=await request<Model<'SavedRoadmap'>>('/ai-learning/roadmaps','POST',{topic:values.topic});
        navigate('/learn/roadmaps/'+plan.id);
      } else { toast('success','Your learning preferences are saved.'); }
    } catch { /* The session client reports the failure. Keep the learner's inputs. */ }
    finally {setBusy(false);}
  }
  if (!prefs.data) return prefs.error?<ErrorMessage error={prefs.error}/>:<Skeletons label="Loading your preferences…"/>;
  const p=prefs.data;
  return <section className="max-w-3xl"><h1 className={pageTitle}>{planning?'Plan your learning roadmap':'Learning preferences'}</h1>
    <p className="mb-6 text-stone-600">{planning?'Choose a goal and review the proposed courses before building your curriculum.':'Choose your study goals, learning style and calendar reminders.'}</p>
    <form onSubmit={save} className={card}><fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
      {planning && <label className="text-sm font-semibold sm:col-span-2">What do you want to learn?<input required minLength={2} maxLength={400} name="topic" defaultValue={params.get('topic')??''} className={field}/></label>}
      <Choice label="Current experience" name="experience" value={p.experience} options={['beginner','intermediate','advanced','expert']}/>
      <label className="text-sm font-semibold">Prior knowledge (optional)<input name="languages" defaultValue={p.languages?.join(', ')} className={field} placeholder="e.g. algebra, sketching, Python"/></label>
      <label className="text-sm font-semibold sm:col-span-2">Learning objective<textarea name="objective" required={planning} maxLength={500} defaultValue={p.objective} className={field} placeholder="What would you like to be able to build or explain?"/></label>
      <Choice label="Learning style" name="style" value={p.style} options={['worked examples','hands-on projects','visual explanations','reading']}/>
      <Choice label="Preparing for" name="purpose" value={p.purpose} options={['personal development','employment','projects']}/>
      <label className="text-sm font-semibold">Daily goal in minutes<input required name="daily_minutes" type="number" min={5} max={480} defaultValue={p.daily_minutes} className={field}/></label>
      <div className="sm:col-span-2"><button className={button}>{busy?'Saving…':planning?'Prepare roadmap for review':'Save preferences'}</button></div>
      {!planning && <fieldset className="space-y-2 border-t border-line pt-3 sm:col-span-2"><legend className="font-semibold">Calendar reminders</legend>
        {(['Daily challenge','Study session','Spaced review','Streak check'] as const).map(r=><label key={r} className="mr-4 inline-flex items-center gap-2"><input type="checkbox" name="reminders" value={r} defaultChecked={p.reminders?.includes(r)}/>{r}</label>)}
        <label className="block">Daily reminder time<input className={field} type="time" required name="reminder_time" defaultValue={p.reminder_time}/></label>
        {!!p.reminders?.length && <a href="/api/v1/workspace/reminders.ics" download className="inline-block py-2 underline">Download saved reminders for your calendar</a>}</fieldset>}
    </fieldset></form>{busy && planning && <div className="mt-4"><Skeletons label="Preparing your course choices…" cards={2}/></div>}</section>;
}
