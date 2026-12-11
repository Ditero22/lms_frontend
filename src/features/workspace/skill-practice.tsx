import type { Answer } from '@/components/objective-answer';
import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, card, ErrorMessage } from '@/components/live-ui';
import { QuestionPlayer } from '@/components/question-player';
import { Skeletons } from '../student/ai/study-components';

const endpoint = '/workspace/skill-drills';
const practiceRoute = '/learn/study/skills';

export function TopicPicker({daily=false}:{daily?:boolean}) {
  const query = usePrivate<Model<'SkillOption'>[]>(endpoint + '/skills');
  const { request,session } = useSession();
  const cache=useQueryClient();
  const navigate = useNavigate();
  const [starting, setStarting] = useState<string>();

  async function start(skill: string) {
    setStarting(skill || 'Daily focus');
    try {
      if(daily){
        const edition=await request<Model<'Edition'>>('/workspace/daily/topic','POST',{topic:skill});
        cache.setQueryData(['private',session?.user_id,'/workspace/daily'],edition);
        navigate('/learn/daily');
        return;
      }
      const drill = await request<Model<'SkillDrill'>>(endpoint,'POST',{skill});
      navigate(practiceRoute + '/' + drill.id);
    } catch {
      return;
    } finally {
      setStarting(undefined);
    }
  }

  const [topic,setTopic]=useState('');
  const skills = [...(query.data ?? [])].sort((first, second) => second.missed - first.missed);
  const selected=skills.find(s=>s.skill===topic);
        return <div className="space-y-3">{query.error?<ErrorMessage error={query.error}/>:!query.data?<Skeletons label="Loading topics…"/>:<>
        <label className="block text-sm font-semibold">Choose a topic<select className="mt-1 block min-h-10 w-full max-w-sm rounded-md border border-line bg-surface px-3" value={topic} onChange={e=>setTopic(e.target.value)}>
          <option value="">Select a topic</option>{daily&&<option value="mixed">Mixed topics · 5 questions</option>}{skills.map(s=><option key={s.skill}>{s.skill}</option>)}</select></label>
        {selected && <p className="text-sm text-stone-600">{Math.min(5,selected.question_count)} questions · {selected.missed} to revisit</p>}
        <button disabled={!topic||!!starting} className={button} onClick={()=>void start(topic)}>{starting?'Opening…':daily?(topic==='mixed'?'Start mixed challenge':'Start daily challenge'):'Start drill'}</button>
      </>}</div>;
}

export function SkillPractice({daily=false}:{daily?:boolean}) {
  const history=usePrivate<Model<'DrillHistory'>[]>(endpoint+'/history',!daily);
  return <div className="mx-auto max-w-3xl space-y-4"><section className="rounded-xl border border-line bg-surface p-5">
    <h2 className="mb-3 font-serif text-2xl">{daily?'Choose today’s challenge':'Practice by skill'}</h2>
    <TopicPicker daily={daily}/></section>
    {!daily && <section className="rounded-xl border border-line bg-surface p-4"><h2 className="font-serif text-xl">Recent drills</h2>{history.error?<ErrorMessage error={history.error}/>:!history.data?<Skeletons label="Loading drill history…"/>:history.data.length?history.data.map(d=><Link className="flex justify-between gap-3 border-b border-line py-2 text-sm font-semibold text-teal-800" key={d.id} to={practiceRoute+'/'+d.id}>{d.skill}<span>{new Date(d.created_at).toLocaleDateString()} · {d.submitted_at?'Review result':'Resume'}</span></Link>):<p className="mt-2 text-sm">Your completed and unfinished drills will appear here.</p>}</section>}
  </div>;
}

export function SkillDrill() {
  const { drillId } = useParams();
  const path = endpoint + '/' + drillId;
  const query = usePrivate<Model<'SkillDrill'>>(path, !!drillId);
  const { request, session } = useSession();
  const cache = useQueryClient();
  const drill = query.data;

  async function submit(answers:Answer[]) {
      const saved = await request<Model<'SkillDrill'>>(path, 'POST', { answers });
      cache.setQueryData(['private', session?.user_id, path], saved);
      for (const affected of ['/workspace/home', '/workspace/evidence', '/workspace/reviews', endpoint + '/skills']) {
        void cache.invalidateQueries({ queryKey: ['private', session?.user_id, affected] });
      }

  }

  return <div className="mx-auto max-w-3xl space-y-5">
    <Link to={practiceRoute} className="text-sm font-semibold text-teal-800 hover:underline">All practice skills</Link>
    {query.error ? <ErrorMessage error={query.error} /> : !drill ? <Skeletons label="Opening your skill drill…" /> : <>
      <h1 className="font-serif text-3xl">{drill.skill} drill</h1>
      {drill.result && <p className={card + ' font-semibold'} role="status">Drill complete · {drill.result.score}%</p>}
      <section className={card}><QuestionPlayer key={drill.id} questions={drill.questions} feedback={drill.result?.feedback} onSubmit={submit} submitLabel="Submit drill"/></section>
      {drill.result && <Link className={button} to="/learn/courses/progress">Review skill evidence</Link>}
    </>}
  </div>;
}
