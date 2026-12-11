import { AnswerKeyFields, answerKey } from './answer-key-fields';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { type Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { ActionForm, card, ErrorMessage, field, Input } from '@/components/live-ui';

export function CourseAssignments({ courseId }: { courseId: string }) {
  const endpoint = `/admin/courses/${courseId}/assignments`;
  const assignments = usePrivate<Model<'WrittenAssignment'>[]>(endpoint);
  const [selected, select] = useState('');
  const { request, session } = useSession();
  const cache = useQueryClient();
  return <section className={card + ' md:col-span-2'}>
    <h2 className="mb-4 text-xl font-semibold">Assignments</h2>
    <ErrorMessage error={assignments.error} />
    <details className="mb-4">
      <summary className="cursor-pointer font-semibold text-teal-800">Create assignment</summary>
      <div className="mt-4">
        <ActionForm label="Publish assignment" action={async (form) => {
          await request(endpoint, 'POST', {
            ...Object.fromEntries(form), key:answerKey(form),
            deadline: Math.floor(Date.parse(String(form.get('deadline')) + '+08:00') / 1000),
            revision_limit: Number(form.get('revision_limit')),
          });
          await cache.invalidateQueries({ queryKey: ['private', session?.user_id, endpoint] });
        }}>
          <Input name="title" label="Assignment title" />
          <label>Instructions<textarea className={field} rows={3} name="instructions" required /></label>
          <AnswerKeyFields/>
          <Input name="deadline" label="Deadline (Philippine time)" type="datetime-local" />
          <label>Allowed submissions<input className={field} name="revision_limit" type="number" min={1} max={10} defaultValue={2} required /></label>
        </ActionForm>
      </div>
    </details>
    {assignments.data?.length === 0 && <p>No assignments published.</p>}
    <ul className="space-y-2">{assignments.data?.map((item) => <li key={item.id}>
      <button className="text-left font-semibold text-teal-800 underline" onClick={() => select(item.id)}>{item.title}</button>
    </li>)}</ul>
    {selected && assignments.data?.find(a=>a.id===selected)?.mode===null && <ActionForm label="Publish objective question" action={async form=>{
      await request('/admin/assignments/'+selected+'/objective','PUT',{instructions:form.get('instructions'),key:answerKey(form)});
      await assignments.refetch();
    }}><Input name="instructions" label="Question"/><AnswerKeyFields/></ActionForm>}
    {selected && <Review key={selected} assignment={selected} />}
  </section>;
}

function Review({ assignment }: { assignment: string }) {
  const endpoint = `/admin/assignments/${assignment}/submissions`;
  const responses = usePrivate<Model<'ReviewSubmission'>[]>(endpoint);
  const { request, session } = useSession();
  const cache = useQueryClient();
  return <div className="mt-5 border-t border-slate-200 pt-4">
    <h3 className="mb-3 font-semibold">Learner submissions</h3>
    <ErrorMessage error={responses.error} />
    {responses.isPending && <p role="status">Loading submissions…</p>}
    {responses.data?.length === 0 && <p>No submitted responses.</p>}
    <ul className="space-y-3">{responses.data?.map((entry) => <li key={entry.id} className="rounded-xl bg-stone-50 p-4">
      <details>
        <summary className="cursor-pointer font-semibold">{entry.learner} · Revision {entry.revision} · {entry.score == null ? 'Ungraded' : `${entry.score}%`}</summary>
        <p className="my-4 whitespace-pre-wrap">{entry.text}</p>
        {!entry.automatic && <ActionForm label="Release grade" action={async (form) => {
          await request(`/admin/submissions/${entry.id}/grade`, 'PUT', { score: Number(form.get('score')), feedback: form.get('feedback') });
          await cache.invalidateQueries({ queryKey: ['private', session?.user_id, endpoint] });
        }}>
          <label>Score (%)<input className={field} type="number" name="score" min={0} max={100} required defaultValue={entry.score ?? undefined} /></label>
          <label>Feedback<textarea className={field} name="feedback" rows={3} required defaultValue={entry.feedback ?? undefined} /></label>
        </ActionForm>}
      </details>
    </li>)}</ul>
  </div>;
}
