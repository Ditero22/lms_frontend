import { LearningDialog } from '@/components/learning-dialog';
import { BookCover, courseSurface, ModuleMeter } from '@/components/course-surface';
import { CoursePreview, PublishedCard, type Publication } from './course-preview';
import { RoadmapReview } from '@/features/workspace';
import { Skeletons, panel } from './study-components';
import { useToast } from '@/components/toasts';
import { AtlasCard, CourseBook } from './catalog-cards';
import { catalog, catalogUrl } from './discover-catalog';
import { DiscoverShelf } from './discover-shelf';
import { useEffect, useRef, useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowUpRight, ChevronRight, Layers3, Search } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, ErrorMessage, pageTitle } from '@/components/live-ui';

type RoadmapSummary = { id: string; title: string; goal: string };
type SavedRoadmap = Model<'SavedRoadmap'>;
type CourseCard = { title: string; description: string };
type Course = CourseCard & { id: string; completed_modules: number; total_modules:number };
type Job = { id: string; title: string; status: 'running' | 'ready' | 'failed' | 'stopping' | 'cancelled'; modules_ready: number; stage?:string;pages_ready?:number;module_items_ready?:number;total_modules?:number;has_draft?: number };
const base = '/ai-learning';

function TopicForm({ label, pending, onSubmit }: { label: string; pending: boolean; onSubmit: (topic: string) => void }) {
  const [topic, setTopic] = useState('');
  return <form onSubmit={(event) => { event.preventDefault(); onSubmit(topic.trim()); }} className="space-y-2">
    <label className="block text-sm font-semibold" htmlFor="studio-topic">Your topic</label>
    <div className="grid gap-2 sm:flex sm:rounded-xl sm:border sm:border-stone-300 sm:bg-white sm:p-1.5 sm:has-[>input:focus]:field-focus">
      <input id="studio-topic" className="min-h-10 min-w-0 flex-1 rounded-lg border border-stone-300 sm:border-0 bg-white px-3 text-stone-950 sm:min-h-9 sm:bg-transparent sm:px-2 sm:focus:outline-none" value={topic}
        onChange={(event) => setTopic(event.target.value)} maxLength={400} minLength={2} required
        placeholder="e.g. algebra, creative writing, or Python" />
      <button className={button + ' gap-2'} disabled={pending || topic.trim().length < 2}>
        {label}<ArrowUpRight size={16} aria-hidden="true" />
      </button>
    </div>
  </form>;
}

export function Discovery() {
  const toast = useToast();
  const [mode, setMode] = useState<'roadmap' | 'course'>('roadmap');
  const savedRoadmaps = usePrivate<RoadmapSummary[]>(base + '/roadmaps');
  const { request } = useSession();
  const navigate = useNavigate();
  const [topic, setTopic] = useState('');
  const [cards, setCards] = useState<CourseCard[]>([]);
  const [busy, setBusy] = useState<'search' | 'build'>();
  const [error, setError] = useState<unknown>();
  const catalogCourses = catalog.flatMap(path => path.courses.map((course, index) => ({
    ...course, index, to: catalogUrl(path.slug) + '?course=' + (index + 1), label: 'View course',
  }))).sort((first, second) => first.index - second.index);
  const publications=usePrivate<Model<'PublishedCourse'>[]>('/published-courses');
  const [preview,setPreview]=useState<Publication>();
  const [view,setView]=useState<'featured'|'custom'>('featured');
  const featuredRoadmaps = catalog.slice(0,10);
  const [catalogSearch,setCatalogSearch]=useState('');
  const term=catalogSearch.trim().toLowerCase();
  const shown=(publications.data??[]).filter(c=>c.title.toLowerCase().includes(term));
  const customMatches=catalogCourses.filter(c=>!publications.data?.some(p=>p.title===c.title) && c.title.toLowerCase().includes(term));

  async function discover(next: string) {
    setTopic(next);
    setError(undefined);
    setBusy('search');
    setCards([]);
    try {
      if (mode === 'roadmap') {
        navigate('/learn/onboarding?topic='+encodeURIComponent(next));
        return;
      }
      const result = await request<{ cards: CourseCard[] }>(base + '/suggestions', 'POST', { topic: next });
      setCards(result.cards);
      toast('success', 'Course suggestions are ready.');
    } catch (error) { setError(error); }
    finally { setBusy(undefined); }
  }

  async function create(card: CourseCard) {
    setError(undefined);
    setBusy('build');
    try {
      const course = await request<{ id: string }>(base + '/courses', 'POST', { topic, card });
      toast('info', 'Course generation started.');
      navigate('/learn/build/' + course.id);
    } catch (error) { setError(error); }
    finally { setBusy(undefined); }
  }
  return <div className="space-y-4 sm:space-y-5">
    <header className="rounded-xl border border-line bg-surface p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="font-serif text-4xl tracking-tight sm:text-5xl">What do you want to learn?</h1>
        <p className="mt-2 text-sm text-stone-700">Explore a roadmap or enroll in a published course.</p></div>
        {<label className="flex w-full items-center gap-2 rounded-lg border border-line bg-surface px-3 focus-within:field-focus sm:w-56">
          <Search aria-hidden="true" size={16}/><input aria-label="Find a course" type="search" value={catalogSearch} onChange={e=>setCatalogSearch(e.target.value)}
            placeholder="Find a course" className="min-h-9 w-full min-w-0 bg-transparent text-sm focus:outline-none"/></label>}
      </div><button type="button" className={button+' mt-3'} onClick={()=>setView('custom')}>Create with AI</button>
      {view==='custom' && <LearningDialog title="Create with AI" close={()=>setView('featured')}>
      <div className="pt-2">
        <div className="mb-4 inline-flex flex-wrap gap-1 rounded-xl bg-stone-200/80 p-1" role="group" aria-label="Discovery mode">
          <button type="button" disabled={Boolean(busy)} aria-pressed={mode === 'roadmap'} onClick={() => { setMode('roadmap'); setCards([]); setError(undefined); }}
            className="min-h-9 rounded-lg px-3 text-sm font-semibold aria-pressed:bg-[#1c453e] aria-pressed:text-white">Learning roadmap</button>
          <button type="button" disabled={Boolean(busy)} aria-pressed={mode === 'course'} onClick={() => { setMode('course'); setCards([]); setError(undefined); }}
            className="min-h-9 rounded-lg px-3 text-sm font-semibold aria-pressed:bg-[#1c453e] aria-pressed:text-white">Single course</button>
        </div>
        <TopicForm label={mode === 'roadmap' ? 'Plan roadmap' : 'Find courses'} pending={Boolean(busy)} onSubmit={(value) => void discover(value)} />
      </div>

    <ErrorMessage error={error} />
    {busy === 'search' && <Skeletons label={mode === 'roadmap' ? 'Planning your roadmap and its courses…' : 'Finding courses for your topic…'} cards={4} />}
    {busy === 'build' && <Skeletons label="Starting course generation…" cards={2} />}
    {cards.length > 0 && busy !== 'build' && <DiscoverShelf title={`Courses for ${topic}`} count={cards.length}>
        {cards.map((card, i) => <li key={card.title} className={panel + ' flex flex-col items-start gap-3 hover:border-teal-600 motion-safe:transition-colors'}>
          <span className="text-sm font-semibold text-teal-800">{i === 0 ? 'Direct match' : 'Related course'}</span>
          <h3 className="font-serif text-2xl">{card.title}</h3>
          <p className="mb-2 whitespace-pre-wrap leading-relaxed text-stone-700">{card.description}</p>
          <button className={button + ' mt-auto gap-2'} onClick={() => void create(card)}>Build this course <ArrowDownRight size={16} aria-hidden="true" /></button>
        </li>)}
    </DiscoverShelf>}
      </LearningDialog>}</header>
    {<div className="space-y-5">
      {!term && <DiscoverShelf title="Roadmaps" count={featuredRoadmaps.length}>
        {featuredRoadmaps.map((path,index)=><li key={path.slug}><AtlasCard path={path} index={index}/></li>)}
      </DiscoverShelf>}
      {publications.error?<ErrorMessage error={publications.error}/>:!publications.data?<Skeletons label="Loading published courses…" cards={3}/>:
        term?<section><h2 className="mb-3 font-serif text-2xl">Course matches</h2>
          {shown.length+customMatches.length===0 && <p>No courses match this search.</p>}
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{shown.map(c=><li key={c.slug}><PublishedCard course={c} open={()=>setPreview(c)}/></li>)}
            {customMatches.map((c,i)=><li key={c.to}><CourseBook course={c} index={i}/></li>)}</ul>
        </section>:<DiscoverShelf title="Published courses" count={shown.length}>{shown.map(c=><li key={c.slug}><PublishedCard course={c} open={()=>setPreview(c)}/></li>)}</DiscoverShelf>}

    </div>}
    {preview && <CoursePreview course={preview} close={()=>setPreview(undefined)}/>}
    <ErrorMessage error={savedRoadmaps.error} />
    {savedRoadmaps.isPending ? <Skeletons label="Loading saved roadmaps…"/> : Boolean(savedRoadmaps.data?.length) &&
      <section className="rounded-lg border border-line bg-surface px-4">
        <h2 className="py-2.5 font-semibold">Your roadmaps</h2>
        <ul className="divide-y divide-line">{savedRoadmaps.data?.map(roadmap=><li key={roadmap.id}>
          <Link className="block py-2 font-semibold text-teal-800 hover:underline" to={`roadmaps/${roadmap.id}`}>{roadmap.title}</Link>
        </li>)}</ul>
      </section>}
  </div>;
}

export function YourCourses() {
  const sources = usePrivate<Model<'CourseSource'>[]>('/workspace/link-guides/course-sources');
  const library = usePrivate<Course[]>(base + '/courses', true, 5000);
  const jobs = usePrivate<Job[]>(base + '/jobs', true, 5000);
  const currentBuild = jobs.data?.find(job => job.status === 'running');
  const stoppedBuilds = jobs.data?.filter((job, index, all) =>
    (job.status === 'failed' || job.status === 'cancelled' || job.status === 'stopping') && all.findIndex(item => item.title === job.title) === index);
  const [courseSearch, setCourseSearch] = useState('');
  const visibleCourses = library.data?.filter((course) =>
    course.title.toLocaleLowerCase().includes(courseSearch.trim().toLocaleLowerCase()));

  return <div className="space-y-5">

    <ErrorMessage error={library.error ?? jobs.error}/>
    {library.isPending ? <Skeletons label="Loading your courses…" /> : <section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-serif text-2xl">Enrolled courses</h2>
        <div className="flex flex-wrap items-center gap-2">
        {Boolean(library.data?.length) && <label className="flex w-48 max-w-full min-h-9 items-center gap-2 rounded-md border border-line bg-surface px-2 focus-within:field-focus">
          <Search size={15}/><input aria-label="Search your courses" placeholder="Search your courses" type="search" value={courseSearch} onChange={e=>setCourseSearch(e.target.value)} className="w-full min-w-0 bg-transparent py-1.5 text-sm focus:outline-none"/></label>}
        <Link to="/learn" className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-sm font-semibold text-teal-800 hover:bg-stone-100">Explore courses <ArrowUpRight size={15}/></Link></div>
      </div>
      {(currentBuild || Boolean(stoppedBuilds?.length)) && <div className="mb-4 min-w-0">
          {currentBuild && <Link to={'/learn/build/'+currentBuild.id} className="mb-2 block rounded-md bg-teal-50 px-3 py-2 text-sm font-semibold">{currentBuild.title} · {currentBuild.stage ?? 'Preparing course'}</Link>}
          {stoppedBuilds?.length?<><h2 className="mb-2 text-sm font-semibold">Course builds to revisit</h2>
            <ul aria-label="Unfinished builds" className="flex max-w-2xl snap-x gap-3 overflow-x-auto py-1">
              {stoppedBuilds.map(job=><li key={job.id} className="w-56 shrink-0 snap-start">
                <Link to={'/learn/build/'+job.id} className="group flex items-center gap-2.5 rounded-md bg-stone-100 px-2.5 py-2 hover:bg-stone-200">
                  <span className="grid size-9 shrink-0 place-items-center rounded bg-[#f0dfbf] text-[#735222]"><Layers3 size={18}/></span>
                  <span className="min-w-0 flex-1"><strong className="block text-sm leading-tight">{job.title}</strong>
                    <span className="text-xs text-stone-600">{job.modules_ready} modules prepared</span></span>
                  <ChevronRight size={14} className="shrink-0 text-stone-600"/>
                </Link>
              </li>)}
            </ul></>:null}
        </div>}
      {library.data?.length === 0 && <p className="text-stone-600">Your enrolled courses will appear here.</p>}
      {Boolean(library.data?.length) && visibleCourses?.length === 0 && <p role="status">No courses match your search.</p>}
      {Boolean(visibleCourses?.length) && <ul aria-label="Saved courses" className="grid gap-3">{visibleCourses?.map(course=>{
        const overview='/learn/courses/'+course.id;
        const done=course.completed_modules;
        const source=sources.data?.find(item=>item.course_id===course.id);
        return <li key={course.id} className={courseSurface+' grid items-center gap-x-5 gap-y-3 p-4 sm:grid-cols-[1fr_auto] sm:px-5'}>
          <div className="flex min-w-0 items-center gap-4">
            <BookCover title={course.title}/>
            <div className="min-w-0"><h3 className="font-serif text-xl leading-tight sm:text-2xl">
              <Link to={overview} aria-label={'Course overview for '+course.title} className="hover:text-teal-800">{course.title}</Link>
            </h3><p className="mt-1 line-clamp-2 max-w-prose text-sm leading-relaxed text-stone-600">{course.description}</p>
            <div className="mt-2 flex items-center gap-2"><span className="w-16 sm:w-24"><ModuleMeter title={course.title} done={done} total={course.total_modules}/></span><span className="text-xs tabular-nums text-stone-600">{done} of {course.total_modules} modules complete</span></div>
            {source && <div className="mt-2 flex flex-wrap items-center gap-x-3 text-xs"><span className="break-all text-stone-600">Course ID · {source.code}</span><Link className="inline-flex min-h-7 items-center font-semibold text-teal-800" to={'/learn/study?kind=reviewer&course='+encodeURIComponent(source.code)}>Create reviewer</Link></div>}</div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 sm:flex-col-reverse sm:border-0 sm:pt-0">
            <Link className="inline-flex min-h-8 items-center text-sm font-semibold text-teal-800" to={'/learn/courses/progress?course='+course.id}>View progress<span className="sr-only"> for {course.title}</span></Link>
            <Link to={done<course.total_modules?overview+'/modules/'+(done+1):overview} className={button+' gap-1'}>{done===course.total_modules?'Review course':done?'Resume course':'Start course'}<span className="sr-only"> {course.title}</span><ChevronRight size={15} aria-hidden="true"/></Link>
          </div>
        </li>;
      })}</ul>}
    </section>}
  </div>;
}

export function GeneratedRoadmap() {
  const toast = useToast();
  const { roadmapId } = useParams();
  const path = `${base}/roadmaps/${roadmapId}`;
  const roadmap = usePrivate<SavedRoadmap>(path);
  const { request } = useSession();
  const navigate = useNavigate();
  const [building, setBuilding] = useState(0);
  const [error, setError] = useState<unknown>();
  async function build(position: number) {
    setError(undefined);
    setBuilding(position);
    try {
      const job = await request<{ id: string }>(`${path}/courses/${position}`, 'POST');
      toast('info', 'Course generation started.');
      navigate('/learn/build/' + job.id);
    } catch (error) { setError(error); }
    finally { setBuilding(0); }
  }
  return <div className="space-y-6">
    <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-teal-800" to="/learn"><ArrowLeft size={16} aria-hidden="true" /> Discover</Link>
    <ErrorMessage error={roadmap.error ?? error} />
    {roadmap.isPending && <Skeletons label="Loading your roadmap…" cards={3} />}
    {roadmap.data && !roadmap.error && <>
      <header className={panel}><h1 className={pageTitle}>{roadmap.data.title}</h1><p className="whitespace-pre-wrap text-stone-700">{roadmap.data.description}</p></header>
      {roadmap.data.status !== 'approved' ? <RoadmapReview key={roadmap.data.revision} roadmap={roadmap.data} refresh={roadmap.refetch}/> :
      <ol className="grid gap-4 sm:grid-cols-2">{roadmap.data.courses.map((course, index) => {
        const position = index + 1;
        const job = roadmap.data?.course_jobs[position];
        return <li key={course.title} className={panel + ' flex flex-col items-start gap-3'}>
          <p className="text-sm font-semibold text-teal-800">Course {position}</p>
          <h2 className="font-serif text-2xl">{course.title}</h2>
          <p className="mb-2 whitespace-pre-wrap text-stone-700">{course.description}</p>
          {job ? <Link className={button + ' mt-auto'} to={`/learn/build/${job}`}>Open course<span className="sr-only"> {course.title}</span></Link> :
            <button className={button + ' mt-auto'} disabled={Boolean(building)} onClick={() => void build(position)}>
              {building === position ? 'Starting course…' : 'Build this course'}<span className="sr-only"> {course.title}</span>
            </button>}
        </li>;
      })}</ol>}
    </>}
  </div>;
}

export function CourseBuild() {
  const toast = useToast();
  const { jobId } = useParams();
  const job = usePrivate<Job>(`${base}/jobs/${jobId}`, true, 4000);
  const { request } = useSession();
  const [retrying, setRetrying] = useState(false);
  async function retry() {
    setRetrying(true);
    try {
      await request(`${base}/jobs/${jobId}/retry`, 'POST');
      announced.current = undefined;
      await job.refetch();
    } catch { /* The session client displays the server error. */ }
    finally { setRetrying(false); }
  }
  const navigate = useNavigate();
  const announced = useRef<string>();
  useEffect(() => {
    const status = job.data?.status;
    if (!job.data || status === 'running' || status==='stopping' || announced.current === job.data.id) return;
    announced.current = job.data.id;
    if (status === 'ready') {
      toast('success', 'Your course is ready.');
      navigate(`/learn/courses/${job.data.id}`, { replace: true });
    } else if (status === 'failed') {
      toast('error', job.data.has_draft ? 'Course preparation stopped. You can resume from the last saved page or question.' : 'Course preparation stopped. Open Discover to start again.');
    }
  }, [job.data, navigate, toast]);
  return <div className="space-y-4">
    <Link className="font-semibold text-teal-800 underline" to="/learn">Discover courses</Link>
    <h1 className={pageTitle}>{job.data?.title ?? 'Course generation'}</h1>
    <ErrorMessage error={job.error} />
    {job.data?.status === 'running' && <button className={button} onClick={async()=>{try{await request(base+'/jobs/'+jobId+'/cancel','POST');await job.refetch();toast('info','Stopping at the next saved checkpoint.');}catch { /* Shared error toast. */ }}}>Stop generation</button>}
    {job.data?.status==='stopping'?<p role="status">Finishing the current checkpoint…</p>:job.data?.status === 'failed' || job.data?.status==='cancelled' ? <section className={panel}><p>{job.data.has_draft ? `Saved ${job.data.pages_ready??0} pages and ${job.data.modules_ready} complete modules. Resume to finish this course.` : 'Open Discover to start this course again.'}</p>
        {Boolean(job.data.has_draft) && <button disabled={retrying} onClick={() => void retry()} className={button + ' mt-3'}>Resume course build</button>}</section> :
      !job.error && <Skeletons label={`${job.data?.stage??"Preparing course"} · ${job.data?.pages_ready??0} pages · ${job.data?.modules_ready??0}${job.data?.total_modules?" of "+job.data.total_modules:""} modules prepared${job.data?.module_items_ready?' · '+job.data.module_items_ready+' questions saved in this module':''}`} cards={2} />}
  </div>;
}
