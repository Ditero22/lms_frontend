import { useState } from 'react';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, ErrorMessage } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../ai/study-components';

export function ReadingTools({courseId,number}:{courseId:string;number:string}){
  const [open,setOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState<unknown>();
  const path='/workspace/lessons/'+courseId+'/'+number+'/journal';
  const journal=usePrivate<Model<'JournalEntry'>>(path,open);
  const {request}=useSession();
  const toast=useToast();
  return <div><button type="button" aria-expanded={open} className="min-h-9 px-2 text-sm font-semibold text-teal-800" onClick={()=>setOpen(!open)}>Reading notebook</button>
    {open&&(journal.error?<ErrorMessage error={journal.error}/>:!journal.data?<Skeletons label="Opening notebook…"/>:
    <form className="grid max-w-prose gap-3 rounded-xl border border-line bg-surface p-4" onSubmit={async e=>{
      e.preventDefault();const values=new FormData(e.currentTarget);setBusy(true);setError(undefined);
      try{await request(path,'PUT',{note:values.get('note'),bookmarked:values.has('bookmarked')});await journal.refetch();toast('success','Notebook saved.');setOpen(false);}catch(e){setError(e);}finally{setBusy(false);}
    }}><label className="text-sm font-semibold">Module notes<textarea name="note" maxLength={8000} defaultValue={journal.data.note} className="mt-1 block w-full rounded border border-line bg-surface p-2" rows={3}/></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bookmarked" defaultChecked={journal.data.bookmarked}/>Bookmark module</label>
      <button className={button+' justify-self-start'} disabled={busy}>Save notebook</button><ErrorMessage error={error}/></form>)}</div>;
}
