import { BookCover, courseSurface, EdgeLight, ModuleMeter } from '@/components/course-surface';
import { ObjectiveAnswer, answered, type Answer } from '@/components/objective-answer';
import { QuestionProgress } from '@/components/question-player';
import { ArrowUpRight, ChevronRight, ClipboardList, ListChecks } from 'lucide-react';
import { Skeletons } from '../ai/study-components';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { usePrivate, useSession } from '@/auth/session';
import { type Model } from '@/api/client';
import { ActionForm, button, card, ErrorMessage, field, Input, pageTitle } from '@/components/live-ui';

type Attempt = Model<'Attempt'>;
const date = new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Manila' });

export function Dashboard() {
  const courses = usePrivate<Model<'Course'>[]>('/catalog');
  const paths = usePrivate<Model<'Path'>[]>('/learning-paths');
  const progress = usePrivate<Model<'CourseProgress'>[]>('/me/dashboard');
  const { request, session } = useSession();
  const cache = useQueryClient();
  const navigate = useNavigate();
  const operation = useRef({ payload: '', key: '' });
  const available = courses.data?.filter((course) => !paths.data?.some((path) => path.course_id === course.id));
  const completed = progress.data?.reduce((sum, item) => sum + item.completed_modules, 0);
  const next = progress.data?.find((item) => item.next_module_id);
  const nextCourse = paths.data?.find((item) => item.id === next?.path_id);
  return <>
    <header className="mb-4 flex flex-wrap items-end justify-between gap-3 border-b border-line pb-4">
      <div><p className="text-sm font-medium text-teal-800">Instructor-led courses</p>
        <h1 className="font-serif text-4xl tracking-tight">Classroom</h1></div>
      <div className="flex flex-wrap items-center gap-2 text-sm font-semibold">
        <Link className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 hover:bg-stone-100" to="/learn/assignments"><ClipboardList size={16}/>Assignments</Link>
        <Link className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 hover:bg-stone-100" to="/learn/grades"><ListChecks size={16}/>Quiz results</Link>
        {next && nextCourse && <Link className={button+' gap-2'} to={`/learn/paths/${next.path_id}/modules/${next.next_module_id}`}>Continue {next.next_module_title}<ArrowUpRight size={16} aria-hidden="true"/></Link>}
      </div>
    </header>
    <ErrorMessage error={paths.error ?? courses.error ?? progress.error} />
    {(paths.isPending || progress.isPending) && <Skeletons label="Loading your classroom…" cards={2} />}
    {paths.data && progress.data && <dl className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-stone-600">
      <div className="flex gap-2"><dt>Learning paths</dt><dd className="font-semibold text-ink">{paths.data.length}</dd></div>
      <div className="flex gap-2"><dt>Modules completed</dt><dd className="font-semibold text-ink">{completed}</dd></div>
    </dl>}
    {Boolean(paths.data?.length) && <h2 className="mb-2 text-xl font-semibold">Classroom courses</h2>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_18rem]">
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,18rem),21rem))] gap-4">
      {paths.data?.map((path) => {
        const result = progress.data?.find((item) => item.path_id === path.id);
        return <article className={courseSurface+' flex flex-col'} key={path.id}>
          <EdgeLight/>
          <div className="flex items-center gap-2 px-3 pt-2"><BookCover title={path.title}/>
            <div className="min-w-0"><h3 className="font-serif text-xl leading-tight">{path.title}</h3>
              <p className="mt-1 text-sm leading-snug text-stone-600">{path.goal}</p></div></div>
          {result && result.total_modules > 0 && <div className="mx-4 mb-3">
            <p className="mb-1 text-xs text-stone-600">{result.completed_modules} of {result.total_modules} modules completed</p>
            <ModuleMeter title={path.title} done={result.completed_modules} total={result.total_modules}/>
          </div>}
          <Link className="mt-auto flex min-h-10 items-center justify-between border-t border-line px-4 text-sm font-semibold text-teal-800 hover:bg-stone-50 rounded-b-xl" to={`/learn/paths/${path.id}`}>Open course outline<ChevronRight size={16} aria-hidden="true"/></Link>
        </article>;
      })}
    </div>
    {Boolean(paths.data?.length) && <aside className={card + ' xl:sticky xl:top-24'}>
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-800">Classroom rhythm</p>
      <h2 className="mt-2 font-serif text-2xl">Learn in sequence</h2>
      <ol className="mt-3 space-y-3 text-sm text-stone-700">
        <li className="flex gap-2"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal-800 text-xs font-bold text-white">1</span><span>Read the source lesson and open its knowledge check.</span></li>
        <li className="flex gap-2"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal-800 text-xs font-bold text-white">2</span><span>Save your answer before the deadline.</span></li>
        <li className="flex gap-2"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-teal-800 text-xs font-bold text-white">3</span><span>Review results and continue to the next module.</span></li>
      </ol>
    </aside>}
    </div>
    {courses.data?.length === 0 && <p className={card}>Ask your instructor to enroll you in a course.</p>}
    {paths.data && Boolean(available?.length) && <details open={paths.data.length===0} className="mt-4 rounded-xl border border-line bg-surface px-4 py-1">
      <summary className="cursor-pointer py-2 font-semibold">Set up a learning path</summary>
      <ActionForm label="Create learning path" action={async (form) => {
        const data = Object.fromEntries(form);
        const payload = JSON.stringify(data);
        if (operation.current.payload !== payload) operation.current = { payload, key: crypto.randomUUID() };
        const result = await request<Model<'PathAccepted'>>('/learning-paths', 'POST', data, operation.current.key);
        await cache.invalidateQueries({ queryKey: ['private', session?.user_id, '/learning-paths'] });
        navigate(`/learn/paths/${result.path_id}`);
      }}>
        <label>Course<select className={field} name="course_id" required>{available?.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
        <Input name="goal" label="Learning goal" />
        <label>Starting level<select className={field} name="starting_level"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></label>
      </ActionForm>
    </details>}

  </>;
}

export function Outline() {
  const { pathId } = useParams();
  const base = `/learning-paths/${pathId}`;
  const path = usePrivate<Model<'Path'>>(base, true, 15_000);
  const modules = usePrivate<Model<'Module'>[]>(base + '/modules', true, 15_000);
  const [query, setQuery] = useState('');
  const matches = usePrivate<Model<'Lesson'>[]>(base + '/search?q=' + encodeURIComponent(query), Boolean(query));
  return <>
    <Link to="/learn/courses" className="text-sm font-semibold text-teal-800">My learnings</Link>
    <header className="my-3 rounded-xl bg-[#173f35] px-5 py-5 text-white"><p className="mb-2 text-xs font-semibold text-emerald-100">Instructor-led course</p><h1 className="font-serif text-4xl">{path.data?.title ?? 'Course outline'}</h1>
      {path.data && <p className="mt-2 max-w-prose text-sm text-emerald-100">{path.data.goal}</p>}
      {modules.data && <p className="mt-3 text-sm">{modules.data.filter(m=>m.state==='completed').length} of {modules.data.length} modules completed</p>}</header>
    <ErrorMessage error={path.error ?? modules.error} />
    {modules.isPending && <Skeletons label="Loading course syllabus…" cards={2}/>}
    {path.data?.status === 'needs_source' && <p className={card}>Waiting for your instructor to publish course material.</p>}
    {Boolean(modules.data?.length) && <section className="my-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-serif text-2xl">Course syllabus</h2>
        <form className="flex gap-2" onSubmit={e=>{e.preventDefault();setQuery(String(new FormData(e.currentTarget).get('query')).trim());}}>
          <input type="search" name="query" aria-label="Search this course" placeholder="Find a lesson" className="min-w-0 w-36 rounded-md border border-line bg-surface px-2 text-sm" onChange={e=>{if(!e.target.value)setQuery('');}}/><button className={button}>Search</button></form></div>
      {query && <div className="mt-3">
        <ErrorMessage error={matches.error} />
        {matches.isPending && <Skeletons label="Searching lessons…"/>}
        {matches.data?.length === 0 && <p>No accessible lessons match “{query}”.</p>}
        {matches.data?.map((item) => <Link className="my-1 flex min-h-9 items-center gap-2 rounded-md bg-surface px-3 text-sm font-semibold text-teal-800 hover:bg-stone-100" key={item.id} to={`modules/${item.id}`}>{item.title}<ChevronRight size={14} aria-hidden="true"/></Link>)}
      </div>}
    </section>}
    <ol className="divide-y divide-line rounded-xl bg-surface px-4">
      {modules.data?.map((module) => <li key={module.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div><p className="text-xs font-semibold text-teal-800">Module {module.position}</p><h3 className="font-semibold">{module.title}</h3><p className="text-sm text-stone-600">Lesson reading · Source material · Knowledge check</p>
          <p className="mt-1 text-sm text-slate-600">{module.unlock_conditions ?? (module.state === 'completed' ? 'Completed' : 'Ready to start')}</p></div>
        {module.state !== 'locked' && <Link className={button} to={`modules/${module.id}`}>{module.state === 'completed' ? 'Review lesson' : 'Open lesson'}</Link>}
      </li>)}
    </ol>
  </>;
}

export function LiveLesson() {
  const { moduleId, pathId } = useParams();
  const lesson = usePrivate<Model<'Lesson'>>(`/modules/${moduleId}`, true, 15_000);
  return <>
    <Link className="text-sm font-semibold text-teal-800" to={`/learn/paths/${pathId}`}>Course outline</Link>
    <h1 className={pageTitle + ' mt-3'}>{lesson.data?.title ?? 'Lesson'}</h1>
    <ErrorMessage error={lesson.error} />
    {lesson.isPending && <p role="status">Loading lesson…</p>}
    {lesson.data && !lesson.error && <>
      <article className={card}>
        <p className="whitespace-pre-wrap leading-relaxed">{lesson.data.explanation}</p>
        <a className="mt-5 inline-block text-sm font-semibold text-teal-800 underline"
          href={`/api/v1/materials/${lesson.data.material_id}/content?module=${moduleId}`} target="_blank" rel="noreferrer">
          {lesson.data.source_name} · {lesson.data.locator}
        </a>
      </article>
      {lesson.data.options.length || lesson.data.mode==='blank' ? <Quiz key={moduleId} lesson={lesson.data} /> :
        <p className={card + ' mt-6'}>The quiz will open after your instructor adds answer choices.</p>}
    </>}
  </>;
}

function Quiz({ lesson }: { lesson: Model<'Lesson'> }) {
  const { request, session } = useSession();
  const cache = useQueryClient();
  const [attempt, setAttempt] = useState<Attempt>();
  const [draft, setDraft] = useState('');
  const [key, setKey] = useState('');
  const [error, setError] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const current = usePrivate<Attempt>(`/attempts/${attempt?.id}`, Boolean(attempt && !attempt.receipt), 10_000);
  useEffect(() => {
    if (!attempt || attempt.receipt) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [attempt]);
  const confirmed = current.data?.receipt ? current.data : attempt;
  function responseValue(text:string):Answer|undefined {
    if(!text)return undefined;
    if(lesson.mode==='blank')return text;
    if(lesson.mode==='multiple')return JSON.parse(text) as number[];
    const index=lesson.options.indexOf(text);
    return index<0?undefined:index;
  }
  const dirty = draft !== confirmed?.response;
  const remaining = confirmed ? Math.max(0, confirmed.deadline - Math.floor(now / 1000)) : 0;

  async function perform(action: () => Promise<Attempt>, resetDraft = false) {
    setBusy(true);
    setError(undefined);
    try {
      const result = await action();
      setAttempt(result);
      if (resetDraft) setDraft(result.response);
      if (result.receipt) await cache.invalidateQueries({ queryKey: ['private', session?.user_id] });
    } catch (error) {
      setError(error);
    } finally {
      setBusy(false);
    }
  }
  const start = () => perform(() => {
    setKey(crypto.randomUUID());
    return request(`/assessment-assignments/${lesson.id}/attempts`, 'POST');
  }, true);
  const endpoint = `/attempts/${confirmed?.id}`;
  return <section className={card + ' mt-6'}>
    <h2 className="mb-3 text-xl font-semibold">Module quiz</h2>
    <ErrorMessage error={error ?? current.error} />
    {!confirmed && <>
      <p className="mb-3 text-slate-700">You have {lesson.duration_minutes} minutes and up to {lesson.attempt_limit} attempts. A correct answer completes this module.</p>
      <button className={button} disabled={busy} onClick={() => void start()}>Start or resume quiz</button>
    </>}
    {confirmed?.receipt && <>
      <p role="status">{lesson.title} · Score {confirmed.score}%</p>
      {confirmed.finalized_at && <p className="my-2 text-sm text-slate-600">{date.format(new Date(confirmed.finalized_at))} PHT</p>}
      {confirmed.score !== 100 && confirmed.attempts_remaining > 0 && <button className={button} disabled={busy} onClick={() => void start()}>Request another attempt</button>}
    </>}
    {confirmed?.receipt && confirmed.score !== 100 && confirmed.attempts_remaining === 0 && <p className="mt-3">All attempts have been used.</p>}
    {confirmed && !confirmed.receipt && <div className="grid items-start gap-4"><QuestionProgress count={1} current={0} answers={answered(responseValue(draft))?{0:responseValue(draft)!}:{}} onJump={()=>document.querySelector<HTMLInputElement>('#classroom-question input')?.focus()}/><div>
      <p className="mb-3 text-sm text-slate-600">Time remaining {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</p>
      <fieldset id="classroom-question" disabled={busy || !remaining} className="space-y-1">
        <legend className="mb-2 font-semibold">{lesson.question}</legend>
        <ObjectiveAnswer label={lesson.question} mode={lesson.mode} options={lesson.options} value={responseValue(draft)}
          onChange={v=>setDraft(typeof v==='number'?lesson.options[v]:typeof v==='string'?v:JSON.stringify(v))}/>
      </fieldset>
      <p role="status" className="my-3 text-sm">{dirty ? 'Changes waiting to be saved' : 'Answer up to date'}</p>
      <div className="flex flex-wrap gap-2">
        <button className={button} disabled={busy || !dirty || !remaining || !answered(responseValue(draft))} onClick={() => void perform(() => request(endpoint + '/responses/answer', 'PUT', { value: draft, revision: confirmed.revision }))}>Save answer</button>
        <button className={button} disabled={busy || dirty || !answered(responseValue(confirmed.response)) || !remaining} onClick={() => {
          if (window.confirm('Submit your saved answer for grading?')) void perform(() => request(endpoint + '/submit', 'POST', { response_set_revision: confirmed.revision }, key));
        }}>Submit quiz</button>
        <button className="px-3 text-sm font-semibold text-teal-800 underline" disabled={busy} onClick={() => {
          void perform(() => request(endpoint, 'GET'));
        }}>Refresh saved answer</button>
      </div></div>
    </div>}
  </section>;
}

export function Grades() {
  const grades = usePrivate<Model<'GradeEntry'>[]>('/me/grades');
  return <>
    <h1 className={pageTitle}>Quiz results</h1>
    <ErrorMessage error={grades.error} />
    {grades.isPending && <Skeletons label="Loading quiz results…"/>}
    {grades.data?.length === 0 && <p className={card}>Your submitted quizzes will appear here.</p>}
    {!!grades.data?.length && <div className="overflow-x-auto rounded-lg border border-line bg-surface"><table className="w-full text-left text-sm">
      <caption className="sr-only">Submitted classroom quiz attempts</caption>
      <thead className="bg-stone-50 text-xs text-stone-600"><tr>{['Quiz and course','Attempt','Score','Submitted (PHT)'].map(h=><th scope="col" className="px-3 py-2" key={h}>{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-line">{grades.data.map(a=><tr key={a.id}><th scope="row" className="px-3 py-3"><span className="block">{a.module_title}</span><span className="text-xs font-normal text-stone-600">{a.course_title}</span></th>
        <td className="px-3">{a.attempt_number}</td><td className="px-3 font-semibold tabular-nums">{a.score}%</td><td className="px-3 text-stone-600">{a.finalized_at?date.format(new Date(a.finalized_at)):'—'}</td></tr>)}</tbody></table></div>}

  </>;
}
