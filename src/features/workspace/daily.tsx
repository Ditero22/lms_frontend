import { useQueryClient } from '@tanstack/react-query';
import { SkillPractice } from './skill-practice';
import type { Answer } from '@/components/objective-answer';
import { ChallengeCalendar } from './challenge-calendar';
import { QuestionPlayer } from '@/components/question-player';
import { Link, useParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, card, ErrorMessage } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

export function Daily() {
  const {day}=useParams();
  const daily=usePrivate<Model<'Edition'>>(day?'/workspace/daily/'+day:'/workspace/daily');
  const current=usePrivate<Model<'Edition'>>('/workspace/daily',!!day);
  const history=usePrivate<string[]>('/workspace/daily/history');
  const archive=usePrivate<string[]>('/workspace/daily/archive');
  const {request,session}=useSession();
  const cache=useQueryClient();
  const toast=useToast();
  const edition=daily.data;
  if (!edition) return daily.error?<ErrorMessage error={daily.error}/>:<Skeletons label="Opening your challenge…" cards={2}/>;
  async function submit(answers:Answer[]) {
    if (!edition) return;
    await request('/workspace/daily/'+edition.day,'POST',{answers});
    await history.refetch();
    const paths=['/workspace/home','/workspace/evidence','/workspace/reviews','/workspace/skill-drills/skills','/workspace/daily','/workspace/daily/'+edition.day];
    await Promise.all(paths.map(path=>cache.invalidateQueries({queryKey:['private',session?.user_id,path]})));
    toast('success','Challenge scored. Your daily reward is saved.');
  }
  return <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]"><div className="min-w-0 space-y-4"><h2 className="sr-only">Daily challenge</h2>
    {!edition.closed && !edition.result && !edition.topic?<SkillPractice daily/>:<>
    {edition.topic && <h2 className="font-serif text-2xl">{edition.topic==='mixed'?'Mixed topics':edition.topic}</h2>}
    {edition.result && <p role="status" className={card+' font-semibold'}>Completed · {edition.result.score}% · {edition.result.xp} XP earned</p>}
    <section aria-label="Daily challenge questions" className="rounded-xl border border-line bg-surface p-4 sm:p-5"><QuestionPlayer numberedNavigation key={edition.day} questions={edition.questions} feedback={edition.result?.feedback}
      readOnly={edition.closed} onSubmit={submit} submitLabel="Submit challenge"/></section>
    {edition.closed && <Link className={button} to="/learn/daily">Open today’s challenge</Link>}
    </>}</div><aside aria-label="Challenge archive" className="rounded-xl border border-line bg-surface p-4 lg:sticky lg:top-20"><h2 className="font-serif text-xl">Challenge archive</h2>
      {archive.error||history.error||current.error?<ErrorMessage error={archive.error||history.error||current.error}/>:
        !archive.data||!history.data||(day&&!current.data)?<Skeletons label="Opening archive…"/>:
        <ChallengeCalendar key={edition.day} days={archive.data} completed={history.data} selected={edition.day} today={current.data?.day??edition.day}/>}
    </aside>
  </div>;
}
