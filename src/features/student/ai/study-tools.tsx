import type { Answer } from '@/components/objective-answer';
import { LinkReviewer } from '@/features/workspace/link-reviewer';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, ArrowRight, BookOpen, ClipboardList, Layers3, Link2 } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { button, ErrorMessage, pageTitle } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Assessment, panel, Skeletons } from './study-components';
import { SourceCitations } from '@/features/workspace/resources';

const compactField='mt-1 block min-h-9 w-full min-w-0 rounded-md border border-line bg-surface px-2 py-1.5 text-sm font-normal text-ink';
const endpoint = '/ai-learning/study-sets';
type Summary = Model<'SetSummary'>;
type Kind = Summary['kind'];
const modes = {
  quiz: { label: 'Quiz', icon: BookOpen, hint: 'Check individual concepts.' },
  exam: { label: 'Exam', icon: ClipboardList, hint: 'Apply ideas across the document.' },
  flashcards: { label: 'Flashcards', icon: Layers3, hint: 'Recall a term, then reveal its meaning.' },
};

function studyTitle(set: Summary) {
  const name = set.source_name.replace(/\.(docx|pdf)$/i, '')
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '')
    .replace(/(?:^|[-_ ])(?:[0-9a-f]{24,64}|\d{10,13})(?=$|[-_ ])/gi, ' ')
    .replace(/[-_]+/g, ' ').trim();
  if (name) return name;
  return modes[set.kind].label + ' · ' + new Date(set.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function SetMeta({ set }: { set: Summary }) {
  return <p className="text-sm text-stone-600">{modes[set.kind].label} · {set.item_count} {set.kind === 'flashcards' ? 'cards' : 'questions'} · <span className="capitalize">{set.difficulty}</span> · {new Date(set.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</p>;
}

export function StudyTools() {
  const [params, setParams] = useSearchParams();
  const selected = params.get('kind');
  const kind = selected === 'flashcards' || selected === 'exam' ? selected : 'quiz';
  const { request, session } = useSession();

  const cache = useQueryClient();
  const navigate = useNavigate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const file = data.get('file');
    if (!(file instanceof File) || !file.size || file.size > 10 * 1024 * 1024) {
      toast('error', 'Choose a PDF or DOCX up to 10 MiB.');
      return;
    }
    data.set('kind', kind);
    setBusy(true);
    try {
      const set = await request<Model<'StudySet'>>(endpoint, 'POST', data);
      void cache.invalidateQueries({ queryKey: ['private', session?.user_id, endpoint] });
      if (active.current) {
        cache.setQueryData(['private', session?.user_id, endpoint + '/' + set.id], set);
        toast('success', 'Your study set is ready and saved.');
        navigate('/learn/study/' + set.id);
      }
    } catch {
      // The session client displays the server error. Keep the form available for retry.
    } finally {
      if (active.current) setBusy(false);
    }
  }

  return <div className="mx-auto max-w-6xl space-y-4">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div><h1 className={pageTitle}>Study tools</h1><p className="text-stone-700">Turn a chapter or a set of notes into practice you can return to.</p></div>
      <div className="flex flex-wrap items-center gap-3"><Link className="min-h-9 content-center text-sm font-semibold text-teal-800" to="/learn/resources?view=documents">Document library</Link>
      <Link to="/learn/study/skills" className={button+' group gap-2'}>Practice by skill<ArrowRight size={16} className="motion-safe:animate-skill-nudge group-hover:[animation-play-state:paused] group-focus:[animation-play-state:paused]" aria-hidden="true"/></Link></div>
    </header>
    <nav aria-label="Generator format" className="flex flex-wrap gap-1 border-b border-line pb-2">
      {([...(Object.keys(modes) as Kind[]),'reviewer'] as const).map(key=>{
        const {label,icon:Icon}=key==='reviewer'?{label:'Reading guide',icon:Link2}:modes[key];
        return <button type="button" key={key} disabled={busy} aria-pressed={(selected==='reviewer'?'reviewer':kind)===key}
          onClick={()=>setParams({kind:key},{replace:true})} className="inline-flex min-h-9 items-center gap-2 rounded-md px-3 text-sm font-semibold hover:bg-stone-100 aria-pressed:bg-[#194d40] aria-pressed:text-white">
          <Icon size={15} aria-hidden="true"/>{label}</button>;
      })}
    </nav>
    {selected==='reviewer'?<LinkReviewer/>:<div className="grid items-start gap-4 md:grid-cols-[minmax(0,1.7fr)_minmax(14rem,1fr)]"><div className="min-w-0 space-y-3">
      <form onSubmit={create} className="rounded-xl border border-line bg-surface px-4 py-4 sm:px-5">
      <fieldset disabled={busy} className="space-y-3">
        <legend className="font-serif text-2xl">{kind==='flashcards'?'Create flashcards':'Create a practice '+kind}</legend>
        <p className="mb-4 text-sm text-stone-600">{modes[kind].hint}</p>
        <label className="block text-sm font-semibold">Study document
          <input name="file" type="file" required accept=".pdf,.docx" aria-describedby="source-hint" className={compactField+' border-dashed file:mr-3 file:font-semibold'} />
        </label>
        <p id="source-hint" className="text-xs leading-relaxed text-stone-600">PDF or Word (.docx) · Up to 10 MiB · 120–24,000 characters. English scans supported.</p>
        <div className="grid max-w-sm grid-cols-2 gap-3">
          <label className="text-sm font-semibold">{kind==='flashcards'?'Cards':'Questions'} <span className="text-xs font-normal">(5–120)</span>
            <input name="item_count" type="number" min={5} max={120} step={1} required defaultValue={8} className={compactField}/>
          </label>
          <label className="text-sm font-semibold">Difficulty<select name="difficulty" defaultValue="normal" className={compactField}>
            <option value="normal">Normal</option><option value="hard">Hard</option><option value="expert">Expert</option>
          </select></label>
        </div>
        <button className={button + ' gap-2'}>{busy ? 'Generating…' : kind === 'flashcards' ? 'Generate flashcards' : 'Generate ' + kind}<ArrowRight size={16} aria-hidden="true" /></button>
      </fieldset>
    </form>
    {busy && <Skeletons label="Reading your document and preparing your set…" cards={2} />}
    </div><StudySets /></div>}
  </div>;
}

export function StudySets(){
  const sets=usePrivate<Summary[]>(endpoint);
  return <section className={panel}><h2 className="mb-3 font-serif text-2xl">Your study sets</h2>
    {sets.isPending ? <Skeletons label="Loading saved sets…" /> : sets.isError ? <ErrorMessage error={sets.error} /> : sets.data.length ?
      <ul className="divide-y divide-line">{sets.data.map(set => <li key={set.id}>
        <Link className="block py-2 hover:underline" to={'/learn/study/' + set.id}><h3 className="break-words font-semibold">{studyTitle(set)}</h3><SetMeta set={set} /></Link>
      </li>)}</ul> : <p className="text-sm text-stone-600">Saved quizzes, exams and flashcards appear here.</p>}
  </section>;
}

function Deck({ cards, start, path }: { cards: Model<'StudyCard'>[]; start: number; path: string }) {
  const index = start;
  const cache = useQueryClient();
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const { request, session } = useSession();
  async function go(next: number) {
    setSaving(true);
    try {
      const result = await request<Model<'Bookmark'>>(path + '/bookmark', 'PUT', { card_index: next });
      cache.setQueryData<Model<'StudySet'>>(['private', session?.user_id, path], previous =>
        previous && { ...previous, card_index: result.card_index });
      setRevealed(false);
    } catch {
      // The session client shows the server error and the learner keeps their place.
    } finally { setSaving(false); }
  }
  const card = cards[index];
  const face = 'col-start-1 row-start-1 flex min-h-56 flex-col justify-center rounded-2xl border px-6 py-8 text-left [backface-visibility:hidden] sm:px-10';
  return <section aria-label="Flashcard review" className="space-y-4">
    <div className="flex justify-between text-sm font-semibold"><span>Card {index + 1} of {cards.length}</span><span className="capitalize">{card.level}</span></div>
    <progress className="block h-1.5 w-full accent-teal-800" max={cards.length} value={index + 1} aria-label="Deck position" />
    <button type="button" aria-label={revealed ? 'Hide answer' : 'Reveal answer'} aria-describedby={revealed ? 'deck-back' : 'deck-front'} aria-expanded={revealed} onClick={() => setRevealed(!revealed)}
      className="block w-full rounded-2xl [perspective:1000px] focus-visible:outline-2 focus-visible:outline-offset-4">
      <span className={`grid rounded-2xl shadow-[0_4px_0_#ded8cb,0_8px_0_#ebe5da] [transform-style:preserve-3d] motion-safe:transition-transform motion-safe:duration-500 ${revealed ? '[transform:rotateY(180deg)]' : ''}`}>
        <span aria-hidden={revealed} className={face + ' border-teal-900 bg-[#173d37] text-white'}>
          <span className="mb-4 text-xs font-semibold tracking-wider text-teal-200">QUESTION</span><span id="deck-front" className="break-words font-serif text-3xl">{card.term}</span>
          <span className="mt-6 text-sm text-teal-100">Reveal answer ↻</span>
        </span>
        <span aria-hidden={!revealed} className={face + ' border-stone-300 bg-[#fffaf0] [transform:rotateY(180deg)]'}>
          <span className="mb-4 text-xs font-semibold tracking-wider text-teal-800">ANSWER</span><span id="deck-back" className="whitespace-pre-wrap break-words text-xl leading-relaxed">{card.explanation}</span>
        </span>
      </span>
    </button>
    <div className="flex justify-between pt-2">
      <button className="min-h-9 font-semibold disabled:opacity-40" disabled={!index || saving} onClick={() => void go(index - 1)}>Previous</button>
      <button className={button} disabled={saving} onClick={() => void go((index + 1) % cards.length)}>{index === cards.length - 1 ? 'Start again' : 'Next card'}</button>
    </div>
  </section>;
}

export function OpenStudySet() {
  const { setId } = useParams();
  const path = endpoint + '/' + setId;
  const set = usePrivate<Model<'StudySet'>>(path);
  const { request } = useSession();
  const data = set.data;
  const submission = useRef({ payload: '', key: '' });
  async function submit(answers: Answer[]) {
    const payload = JSON.stringify([setId, answers]);
    if (submission.current.payload !== payload) submission.current = { payload, key: crypto.randomUUID() };
    const result = await request<Model<'PracticeScore'>>(path + '/submit', 'POST', { answers }, submission.current.key);
    submission.current = { payload: '', key: '' };
    await set.refetch();
    return result;
  }
  return <div className="mx-auto max-w-3xl space-y-5">
    <Link to="/learn/study" className="inline-flex min-h-11 items-center gap-2 font-semibold text-teal-800"><ArrowLeft size={16} /> Study tools</Link>
    {set.isPending ? <Skeletons label="Opening your set…" /> : <ErrorMessage error={set.error} />}
    {data && !set.isError && <><header><h1 className={pageTitle + ' break-words'}>{studyTitle(data)}</h1><SetMeta set={data} /></header>
      <SourceCitations setId={data.id}/>
      {data.kind === 'flashcards' ? <Deck key={data.id} start={data.card_index ?? 0} path={path} cards={data.items.filter(item => 'term' in item)} /> :
        <section className={panel}><h2 className="text-xl font-semibold">Practice {data.kind}</h2><p className="text-stone-600">Answer each question before submitting. You can retake this set as often as you like.</p>
          <Assessment key={data.id} questions={data.items.filter(item => 'prompt' in item)} submit={submit} drafted={data.drafted} saveAnswer={async(question,choice)=>{await request(path+'/draft','PUT',{question,choice});}} />
        </section>}
      {!!data.history?.length && <section className={panel}><h2 className="mb-3 text-xl font-semibold">Recent attempts</h2>
        <ul className="divide-y divide-stone-200">{data.history.map(entry => <li key={entry.attempt_number} className="flex items-center justify-between gap-3 py-3">
          <div><strong>Attempt {entry.attempt_number}</strong><p className="text-sm text-stone-600">{new Date(entry.submitted_at).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</p></div>
          <span className="font-mono text-xl">{entry.score}%</span>
        </li>)}</ul></section>}
    </>}
  </div>;
}
