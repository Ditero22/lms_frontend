import { useState, type FormEvent } from 'react';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { button, card, field, ErrorMessage } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

export function Journal({course,number}:{course:string;number:string}) {
  const path='/workspace/lessons/'+course+'/'+number+'/journal';
  const entry=usePrivate<Model<'JournalEntry'>>(path);
  const {request}=useSession();
  const [busy,setBusy]=useState(false);
  const toast=useToast();
  async function save(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    setBusy(true);
    try {
      await request(path,'PUT',{note:form.get('note'),bookmarked:form.has('bookmarked')});
      await entry.refetch();toast('success','Lesson notes saved.');
    } catch { /* Shared request errors. */ } finally {setBusy(false);}
  }
  if (!entry.data) return entry.error?<ErrorMessage error={entry.error}/>:<Skeletons label="Loading personal notes…"/>;
  return <details className={card+' mt-4'}><summary className="cursor-pointer font-semibold">My notes and bookmark</summary><form onSubmit={save} className="mt-4 grid gap-3">
    <label>Personal notes<textarea name="note" maxLength={8000} className={field} defaultValue={entry.data.note}/></label>
    <label className="flex min-h-10 items-center gap-2"><input name="bookmarked" type="checkbox" defaultChecked={entry.data.bookmarked}/>Bookmark this lesson</label><button disabled={busy} className={button+' justify-self-start'}>{busy?'Saving…':'Save notes'}</button></form></details>;
}
