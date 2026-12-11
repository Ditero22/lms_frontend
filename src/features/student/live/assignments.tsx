import { History } from 'lucide-react';
import { ObjectiveAnswer, answered, type Answer } from '@/components/objective-answer';
import { Skeletons } from '../ai/study-components';
import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { type Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { ActionForm, card, ErrorMessage, pageTitle } from '@/components/live-ui';

const date = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' });

export function Assignments() {
  const assignments = usePrivate<Model<'WrittenAssignment'>[]>('/me/assignments');
  return <>
    <h1 className={pageTitle}>Assignments</h1>
    <ErrorMessage error={assignments.error} />
    {assignments.isPending && <Skeletons label="Loading assignments…"/>}
    {assignments.data?.length === 0 && <p className={card}>No assignments are due.</p>}
    <div className="space-y-4">{assignments.data?.map((item) => <Assignment key={item.id} item={item} />)}</div>
  </>;
}

function Assignment({ item }: { item: Model<'WrittenAssignment'> }) {
  const [answer,setAnswer]=useState<Answer>();
  const endpoint = `/assignments/${item.id}/submissions`;
  const history = usePrivate<Model<'WrittenReceipt'>[]>(endpoint);
  const { request, session } = useSession();
  const cache = useQueryClient();
  const operation = useRef({ payload: '', key: '' });
  const revision = history.data?.[0]?.revision ?? 0;
  const closed = Date.now() >= item.deadline * 1000;
  return <article className="grid max-w-6xl items-start gap-3 md:grid-cols-[minmax(0,1fr)_minmax(16rem,0.58fr)]">
    <section className="min-w-0 space-y-3 rounded-xl border border-line bg-surface p-4 sm:p-5">
    <h2 className="text-xl font-semibold">{item.title}</h2>
    <p className="mb-3 mt-1 text-sm text-slate-600">Due {date.format(new Date(item.deadline * 1000))} PHT · {revision} of {item.revision_limit} submissions used</p>
    <p className="whitespace-pre-wrap">{item.instructions}</p>
    {closed && <p className="mb-4 text-sm font-semibold">Submissions are closed.</p>}
    {!item.mode && <p className="text-sm text-stone-600">Your instructor is preparing an objective question. Your submission history is available alongside this question.</p>}
    {item.mode && history.data && !history.error && !closed && revision < item.revision_limit &&
      <ActionForm label={revision ? 'Submit revision' : 'Submit assignment'} action={async () => {
        if(!answered(answer))throw new Error('Answer the question before submitting.');
        const data = { answer, revision };
        const payload = JSON.stringify(data);
        if (operation.current.payload !== payload) operation.current = { payload, key: crypto.randomUUID() };
        try {
          await request(endpoint, 'POST', data, operation.current.key);
          setAnswer(undefined);
        } finally {
          await cache.invalidateQueries({ queryKey: ['private', session?.user_id, endpoint] });
        }
      }}>
        <ObjectiveAnswer mode={item.mode} options={item.options??[]} value={answer} onChange={setAnswer} label={item.instructions}/>
      </ActionForm>}
    </section>
    <aside aria-label={'Submission history for '+item.title} className="min-w-0 rounded-xl border border-line bg-surface shadow-[0_2px_0_var(--workspace-line)]">
      <header className="flex items-center gap-2 rounded-t-xl border-b border-line bg-stone-100 px-4 py-3">
        <History size={17} aria-hidden="true" className="text-teal-800"/><h3 className="font-semibold">Submission history</h3>
      </header>
      <ErrorMessage error={history.error}/>
      {history.isPending && <Skeletons label="Loading submission history…"/>}
      {history.data?.length===0 && <p className="p-4 text-sm text-stone-600">Your first submitted answer will appear here.</p>}
      <ol className="divide-y divide-line">{history.data?.map(entry=><li key={entry.id} className="px-4 py-3">
        <p className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold">Revision {entry.revision}
          <span className={'rounded px-2 py-0.5 text-xs '+(entry.score==null?'bg-[#f0dfbf] text-[#654921]':'bg-stone-100 text-ink')}>{entry.score==null?'Awaiting grade':entry.score+'%'}</span></p>
        <p className="mt-1 text-xs text-stone-600">Submitted {date.format(new Date(entry.accepted_at))} PHT</p>
        {entry.feedback && <p className="mt-2 whitespace-pre-wrap break-words">{entry.feedback}</p>}
        <details className="mt-2 text-sm"><summary className="cursor-pointer font-semibold text-teal-800">Submitted response</summary><p className="mt-2 whitespace-pre-wrap break-words">{entry.text}</p></details>
      </li>)}</ol>
    </aside>
  </article>;
}
