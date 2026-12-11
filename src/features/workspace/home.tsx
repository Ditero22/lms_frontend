import { TopicPicker } from './skill-practice';
import { ArrowUpRight, Bookmark, CalendarDays, Check, Flag, Target, Sparkles, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { ErrorMessage, card } from '@/components/live-ui';
import { DiscoverRobot } from '../student/ai/discover-robot';
import { catalog } from '../student/ai/discover-catalog';
import { Skeletons } from '../student/ai/study-components';

export function Home() {
  const { session } = useSession();
  const query = usePrivate<Model<'HomeData'>>('/workspace/home');
  const roadmaps = usePrivate<Model<'RoadmapSummary'>[]>('/ai-learning/roadmaps');
  const enrollments=usePrivate<{id:string;title:string;completed_modules:number;total_modules:number}[]>('/ai-learning/courses');
  const publications=usePrivate<Model<'PublishedCourse'>[]>('/published-courses');
  const daily=usePrivate<Model<'Edition'>>('/workspace/daily');
  const classroom=usePrivate<Model<'CourseProgress'>[]>('/me/dashboard');
  const continuing=[
    ...(enrollments.data??[]).filter(c=>c.completed_modules<c.total_modules).map(c=>({title:c.title,to:'/learn/courses/'+c.id+'/modules/'+(c.completed_modules+1)})),
    ...(classroom.data??[]).filter(p=>p.next_module_id).map(p=>({title:p.next_module_title,to:'/learn/paths/'+p.path_id+'/modules/'+p.next_module_id})),
  ];
  if (query.isPending) return <Skeletons label="Loading your learning activity…" cards={3} />;
  const home = query.data;
  if (!home || query.error) return <ErrorMessage error={query.error} />;
  const recent = home.recent[0];
  const date = new Date(home.daily_day + 'T12:00:00');
  const name = session?.display_name.split(' ')[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const enrolledTitles = new Set((enrollments.data ?? []).map((course) => course.title));
  const paths = catalog.filter(path => path.courses.some(course => enrolledTitles.has(course.title)));
  const editions = new Map((publications.data ?? []).filter(course => !course.enrollment && !enrolledTitles.has(course.title)).map(course => [course.title, course]));
  // Continue a familiar subject first. New learners see entry courses from different roadmaps.
  const orderedTitles = new Set([...paths.flatMap(path => path.courses.map(c => c.title)), ...catalog.map(path => path.courses[0].title), ...editions.keys()]);
  const recommendations = Array.from(orderedTitles).flatMap(title => editions.get(title) ?? []).slice(0, 3);
  return <div className="space-y-4">
    <div className="grid items-stretch gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(15rem,1fr)]">
      <section className="overflow-hidden rounded-xl border border-line bg-surface">
        <header className="relative isolate flex min-h-28 flex-col justify-center py-4 pl-4 pr-28 sm:min-h-36 sm:pl-6 sm:pr-48">
          <p className="mb-2 flex items-center gap-2 text-sm text-stone-600"><CalendarDays size={16}/>{date.toLocaleDateString(undefined,{weekday:'long', month:'long',day:'numeric'})}</p>
          <h1 className="break-words font-serif text-3xl leading-tight tracking-tight sm:text-4xl">{greeting}, {name}.</h1>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-stone-600">A small, focused session today keeps your longer learning path moving.</p>
          <DiscoverRobot/>
        </header>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 bg-[#153f36] px-4 py-4 text-white sm:px-6">
          <div className="min-w-0 flex-1 basis-52">
            {recent && <p className="mb-1 text-sm text-emerald-100">{recent.course_title} · Module {recent.number}</p>}
            <h2 className="font-serif text-2xl leading-tight">{recent ? recent.title : 'What will you learn next?'}</h2>
          </div>
          <Link className="inline-flex min-h-10 items-center gap-2 rounded-md bg-[#d4eea2] px-3 text-sm font-semibold text-[#17382c] hover:bg-[#e0f5b8]" to={recent ? '/learn/courses/'+recent.course_id+'/modules/'+recent.number : '/learn'}>
            {recent ? 'Continue lesson' : 'Explore courses'}<ArrowUpRight size={15}/>
          </Link>
        </div>
      </section>
      <section className="flex flex-col justify-between gap-3 rounded-xl border border-[#b7ca9d] bg-[#e6eed8] p-4 text-[#193b30] sm:p-5">
        <div className="flex items-start justify-between gap-3"><div>
          <p className="mb-1 text-xs font-semibold">{date.toLocaleDateString(undefined,{month:'long',day:'numeric'})}</p>
          <h2 className="font-serif text-3xl leading-tight">Daily challenge</h2></div>
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#a0b98c]">{home.daily_done?<Check size={20}/>:<Flag size={20}/>}</span></div>
        <p className="text-sm">{home.daily_done?'Your daily challenge result is ready.':'Pick a topic for today’s challenge and earn 25 XP when you finish.'}</p>
        {daily.error?<ErrorMessage error={daily.error}/>:!daily.data?<Skeletons label="Opening daily topics…"/>:
          daily.data.topic||home.daily_done?<Link className="flex min-h-10 items-center justify-between rounded-md bg-[#234c3c] px-3 text-sm font-semibold text-white" to="/learn/daily">{home.daily_done?'Review challenge':'Resume daily challenge'}<ArrowUpRight size={16}/></Link>:<TopicPicker daily/>}
      </section>
    </div>
    {enrollments.error||classroom.error?<ErrorMessage error={enrollments.error||classroom.error}/>:enrollments.isPending||classroom.isPending?<Skeletons label="Opening recent courses…"/>:continuing.length>0 &&
      <section className="flex flex-wrap items-center gap-x-3 gap-y-1"><h2 className="text-sm font-semibold">Continue learning</h2>
        <ul className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-1">{continuing.map(c=><li key={c.to} className="shrink-0"><Link className="inline-flex min-h-9 items-center gap-2 rounded-md border border-line bg-surface px-3 text-sm hover:border-teal-700" to={c.to}>{c.title}<ArrowUpRight size={14}/></Link></li>)}</ul></section>}
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4">{[
      ['Current streak',home.streak+(home.streak===1?' day':' days')],['Weekly XP',home.weekly_xp],['Assessments this week',home.weekly_attempts],['Daily goal',home.minutes_goal+' min'],
    ].map(([label,value])=><div key={label} className="bg-surface px-4 py-3"><dt className="text-sm text-stone-600">{label}</dt><dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd></div>)}</dl>
    <div className="grid items-stretch gap-4 md:grid-cols-[minmax(0,1fr)_minmax(13rem,25%)]">
    <section className="rounded-xl border border-line bg-surface px-4 py-3">
      <h2 className="font-serif text-xl">Learning activity</h2>
      <p className="my-2 text-sm text-stone-600">Assessments submitted in the last 28 days</p>
      <ol aria-label="Daily assessment totals" className="grid grid-cols-14 gap-1.5 md:grid-cols-28">{home.days.map(day=><li key={day.day} title={day.day+' · '+day.attempts+' submissions'} className={'aspect-square rounded '+(day.attempts>2?'bg-teal-800':day.attempts?'bg-teal-500':'bg-stone-200')}><span className="sr-only">{day.day}, {day.attempts} submissions</span></li>)}</ol>
    </section>
    <section className="rounded-xl border border-line bg-surface px-4 py-3"><h2 className="mb-2 flex items-center gap-2 font-serif text-xl"><Target size={20}/> My roadmaps</h2>
      {roadmaps.isPending ? <Skeletons label="Loading roadmaps…"/> : roadmaps.error ? <ErrorMessage error={roadmaps.error}/> : roadmaps.data?.length ? roadmaps.data.slice(0,4).map(r=><Link key={r.id} className="block border-b border-stone-200 py-2 font-semibold text-teal-800" to={'/learn/roadmaps/'+r.id}>{r.title}</Link>) : <Link to="/learn/onboarding" className="flex min-h-10 items-center justify-between gap-3 rounded-md border border-line px-3 text-sm font-semibold text-teal-800 hover:bg-stone-100">Plan your first roadmap<ArrowUpRight size={15}/></Link>}</section></div>
      {home.bookmarks.length>0 && <section className={card}><h2 className="mb-3 flex items-center gap-2 font-serif text-2xl"><Bookmark size={20}/> Bookmarked lessons</h2>{home.bookmarks.map(m=><Link key={m.course_id+m.number} to={'/learn/courses/'+m.course_id+'/modules/'+m.number} className="block py-1 font-semibold text-teal-800">{m.title}</Link>)}</section>}
      {publications.isPending || enrollments.isPending ? <Skeletons label="Curating your next courses…" cards={3}/> : publications.error ? <ErrorMessage error={publications.error}/> : recommendations.length > 0 && <section className="overflow-hidden rounded-2xl border border-[#b7ca9d] bg-[#e6eed8] p-4 text-[#193b30] sm:p-5"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#42694e]"><Sparkles size={14} aria-hidden="true" /> Curated for your next step</p><h2 className="mt-1 font-serif text-2xl">Discover something useful</h2></div><Link className="text-sm font-semibold text-[#176653]" to="/learn">Browse all courses <ArrowUpRight className="inline" size={14} aria-hidden="true" /></Link></div><ul className="mt-4 grid gap-3 md:grid-cols-3">{recommendations.map((course, index) => <li key={course.slug}><Link className="group flex h-full flex-col rounded-xl border border-[#c3d3b2] bg-white/60 p-3 transition-colors hover:border-[#176653] hover:bg-white" to={`/learn/library/${course.slug}`}><span className={'grid size-9 place-items-center rounded-lg text-white ' + (index === 0 ? 'bg-[#174b3f]' : index === 1 ? 'bg-[#4e4b72]' : 'bg-[#8b4d36]')}><BookOpen size={17} aria-hidden="true" /></span><h3 className="mt-3 font-serif text-xl leading-tight group-hover:text-[#176653]">{course.title}</h3><p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#395345]">{course.description}</p><span className="mt-4 text-xs font-semibold text-[#176653]">{course.module_titles.length} modules · Explore course <ArrowUpRight className="inline" size={13} aria-hidden="true" /></span></Link></li>)}</ul></section>}
  </div>;
}
