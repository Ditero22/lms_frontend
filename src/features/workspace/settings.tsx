import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, card, ErrorMessage, field, pageTitle } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

export function Settings() {
  const {session,request,logout}=useSession();
  const prefs=usePrivate<Model<'Preferences'>>('/workspace/preferences');
  const cache=useQueryClient();
  const toast=useToast();
  const [busy,setBusy]=useState(false);
  if (!prefs.data) return prefs.error?<ErrorMessage error={prefs.error}/>:<Skeletons label="Loading settings…"/>;
  const current=prefs.data;
  return <div className="max-w-5xl space-y-5"><h1 className={pageTitle}>Settings</h1>
    <div className="grid items-start gap-5 lg:grid-cols-2">
    <section className={card}><h2 className="font-serif text-2xl">Account</h2>
      <p className="mt-2 font-semibold">{session?.display_name}</p><p className="text-sm text-stone-600">Learner account</p>
      <div className="mt-3 flex flex-wrap items-center gap-4"><Link className="font-semibold text-teal-800 underline" to="/learn/profile">View profile</Link>
      <button className="min-h-9 text-sm font-semibold underline" onClick={()=>void logout().catch(()=>{})}>Sign out</button></div>
    </section>
    <form className={card+' space-y-4'} onSubmit={async e=>{
      e.preventDefault();
      const form=new FormData(e.currentTarget);
      setBusy(true);
      try {
        const saved=await request<Model<'Preferences'>>('/workspace/preferences','PUT',{...current,theme:form.get('theme'),timezone:form.get('timezone')});
        cache.setQueryData(['private',session?.user_id,'/workspace/preferences'],saved);
        toast('success','System settings saved.');
      } catch { /* The session client reports failed saves. */ } finally {setBusy(false);}
    }}><h2 className="font-serif text-2xl">System</h2>
      <label className="block font-semibold">Appearance<select className={field} name="theme" defaultValue={current.theme}>
        <option value="system">Use device setting</option><option value="light">Light</option><option value="dark">Dark</option>
      </select></label>
      <label className="block font-semibold">Timezone<input className={field} name="timezone" required defaultValue={current.timezone} list="system-timezones"/>
        <datalist id="system-timezones">{['UTC','Asia/Manila','America/New_York','Europe/London','Asia/Tokyo'].map(t=><option key={t}>{t}</option>)}</datalist></label>
      <button className={button} disabled={busy}>{busy?'Saving…':'Save system settings'}</button>
    </form>
    </div>
  </div>;
}
