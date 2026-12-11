import { useEffect, useState } from 'react';
import { Award, BookOpen, CheckCircle2, ChevronRight, Clock3, Download, ExternalLink, Flame, Pencil, Sparkles, Target, Trophy } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, card, ErrorMessage, field, UserAvatar } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { BookCover, courseSurface, ModuleMeter } from '@/components/course-surface';
import { Skeletons } from '../student/ai/study-components';

type EnrolledCourse = { id: string; title: string; description: string; total_modules:number; completed_modules: number };
type ProfileTab = 'overview' | 'courses' | 'achievements' | 'certificates' | 'activity';

const tabs: Array<{ id: ProfileTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'courses', label: 'My courses' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'activity', label: 'Activity' },
];

const achievementCriteria = [
  ['First daily challenge', 'Complete one daily challenge'],
  ['Seven daily editions', 'Complete seven daily challenges'],
  ['Five skill drills', 'Submit five skill drills'],
  ['First course certificate', 'Pass a course final'],
  ['First reviewed project', 'Earn feedback on a project'],
] as const;

const coverVariants = {
  emerald: 'from-[#123b31] via-[#1c5948] to-[#295343]',
  orchard: 'from-[#254b38] via-[#4a7450] to-[#8c9a58]',
  night: 'from-[#10263a] via-[#203d5a] to-[#4a5b78]',
  sand: 'from-[#57432f] via-[#8c6f4e] to-[#b79b6c]',
} as const;

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('The image could not be read.'));
    reader.onerror = () => reject(new Error('The image could not be read.'));
    reader.readAsDataURL(file);
  });
}

function Stat({ value, label, icon: Icon }: { value: string | number; label: string; icon: typeof Award }) {
  return <div className="min-w-0 border-l border-emerald-100/20 pl-3 first:border-0 first:pl-0">
    <dt className="flex items-center gap-1.5 text-xs text-emerald-100"><Icon size={14} aria-hidden="true" />{label}</dt>
    <dd className="mt-1 text-xl font-semibold tabular-nums text-white">{value}</dd>
  </div>;
}

function AchievementBadge({ title, unlocked, detail }: { title: string; unlocked: boolean; detail: string }) {
  return <li className={'flex items-center gap-3 rounded-2xl border p-3 ' + (unlocked ? 'border-amber-700/40 bg-surface' : 'border-line bg-surface/70')}>
    <span className={'grid size-11 shrink-0 place-items-center rounded-xl ' + (unlocked ? 'bg-gradient-to-br from-amber-300 to-amber-600 text-amber-950 shadow-[0_5px_15px_rgb(180_120_35_/_0.22)]' : 'bg-stone-200 text-stone-500')}>
      {unlocked ? <Trophy size={20} aria-hidden="true" /> : <Target size={20} aria-hidden="true" />}
    </span>
    <span className="min-w-0"><strong className="block text-sm">{title}</strong><span className="block text-xs leading-relaxed text-stone-600">{unlocked ? `Unlocked · ${detail}` : detail}</span></span>
  </li>;
}

export function Profile() {
  const path = '/workspace/portfolio';
  const data = usePrivate<Model<'Portfolio'>>(path);
  const home = usePrivate<Model<'HomeData'>>('/workspace/home');
  const courses = usePrivate<EnrolledCourse[]>('/ai-learning/courses');
  const { session, request } = useSession();
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(false);
  const [avatarData, setAvatarData] = useState('');
  const [coverVariant, setCoverVariant] = useState<keyof typeof coverVariants>('emerald');
  const [params, setParams] = useSearchParams();
  const toast = useToast();
  const activeTab = (tabs.some((tab) => tab.id === params.get('tab')) ? params.get('tab') : 'overview') as ProfileTab;

  const profile = data.data;
  const enrolled = courses.data ?? [];
  const completedCourses = enrolled.filter((course) => course.completed_modules >= course.total_modules);
  const activeCourses = enrolled.filter((course) => course.completed_modules > 0 && course.completed_modules < course.total_modules);
  const nextCourse = activeCourses[0] ?? enrolled.find((course) => course.completed_modules < course.total_modules);
  useEffect(() => {
    if (!profile) return;
    setAvatarData(profile.avatar_data ?? '');
    if (profile.cover_variant && profile.cover_variant in coverVariants) setCoverVariant(profile.cover_variant as keyof typeof coverVariants);
  }, [profile?.avatar_data, profile?.cover_variant]);

  if (!profile) return data.error ? <ErrorMessage error={data.error} /> : <Skeletons label="Opening your profile…" cards={4} />;

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = { ...Object.fromEntries(new FormData(event.currentTarget)), avatar_data: avatarData, cover_variant: coverVariant };
    setBusy(true);
    try {
      await request(path, 'PUT', values);
      await data.refetch();
      setEditing(false);
      toast('success', 'Profile saved.');
    } catch {
      // The session client shows the actionable error toast.
    } finally {
      setBusy(false);
    }
  }

  function chooseTab(tab: ProfileTab) {
    const next = new URLSearchParams(params);
    if (tab === 'overview') next.delete('tab'); else next.set('tab', tab);
    setParams(next, { replace: true });
  }

  return <div className="mx-auto max-w-6xl space-y-5">
    <header className={'relative isolate overflow-hidden rounded-[1.75rem] bg-gradient-to-br text-white shadow-[0_20px_55px_rgb(18_59_49_/_0.22)] ' + (editing ? coverVariants[coverVariant] : coverVariants[profile.cover_variant as keyof typeof coverVariants] ?? coverVariants.emerald)}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-80 [background:radial-gradient(circle_at_84%_18%,#75b88d88_0,transparent_18%),radial-gradient(circle_at_68%_0%,#b7d8ab55_0,transparent_24%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-20 size-56 rounded-full border border-emerald-100/20 [transform:rotateX(62deg)_rotateZ(-25deg)] motion-safe:animate-[ambient-ring-float_13s_ease-in-out_infinite]" />
      <div className="relative p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <UserAvatar name={session?.display_name} src={editing ? avatarData : profile.avatar_data} size="lg" className="border-2 border-emerald-100/70" />
            <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-100/75">Learning portfolio</p><h1 className="mt-1 truncate font-serif text-3xl tracking-tight sm:text-4xl">{session?.display_name}</h1><p className="mt-1 truncate text-sm text-emerald-100/75">{session?.email}</p></div>
          </div>
          <button type="button" className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-emerald-100/30 bg-white/10 px-3 text-sm font-semibold text-white hover:bg-white/20" onClick={() => { setAvatarData(profile.avatar_data ?? ''); setCoverVariant(profile.cover_variant in coverVariants ? profile.cover_variant as keyof typeof coverVariants : 'emerald'); setEditing(!editing); }} aria-expanded={editing}><Pencil size={15} aria-hidden="true" />{editing ? 'Close editor' : 'Edit profile'}</button>
        </div>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-emerald-50/90">{profile.biography || 'Build a learning identity by describing what you are curious about and where you want to go next.'}</p>
        {profile.interests && <p className="mt-2 flex items-center gap-2 text-xs text-emerald-100/75"><Sparkles size={14} aria-hidden="true" />Interested in {profile.interests}</p>}
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-emerald-100/20 pt-4 sm:grid-cols-5">
          <Stat value={courses.data ? enrolled.length : '—'} label="Enrolled" icon={BookOpen} /><Stat value={courses.data ? activeCourses.length : '—'} label="In progress" icon={Clock3} /><Stat value={courses.data ? completedCourses.length : '—'} label="Completed" icon={CheckCircle2} /><Stat value={profile.certificates.length} label="Certificates" icon={Award} /><Stat value={home.data?.streak ?? '—'} label="Day streak" icon={Flame} />
        </dl>
      </div>
    </header>

    {editing && <form className={card + ' grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,0.7fr)]'} onSubmit={(event) => void saveProfile(event)}>
      <div><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Personal details</p><h2 className="mt-1 font-serif text-2xl">Shape your learner profile</h2></div><button type="button" aria-label="Close profile editor" className="grid size-9 place-items-center rounded-lg hover:bg-stone-100" onClick={() => setEditing(false)}>×</button></div>
        <div className="mt-4 flex flex-wrap items-center gap-3"><UserAvatar name={session?.display_name} src={avatarData} size="md" /><div><label className="inline-flex min-h-9 cursor-pointer items-center rounded-lg border border-line bg-surface px-3 text-sm font-semibold hover:bg-stone-100">Change photo<input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; if (file.size > 200_000) { toast('error', 'Choose an image smaller than 200 KB.'); return; } void readImage(file).then(setAvatarData).catch(() => toast('error', 'That image could not be read.')); }} /></label>{avatarData && <button type="button" className="ml-2 text-sm font-semibold text-teal-800" onClick={() => setAvatarData('')}>Remove</button>}<p className="mt-1 text-xs text-stone-600">PNG, JPG or WebP · 200 KB maximum</p></div></div>
        <label className="mt-4 block text-sm font-semibold">Biography<textarea name="biography" className={field + ' min-h-28 resize-y'} defaultValue={profile.biography} maxLength={1800} placeholder="What are you learning, building, or curious about?" /></label>
        <p className="mt-1 text-xs text-stone-600">Keep it concise and useful to your future self.</p>
      </div>
      <div className="flex flex-col"><label className="block text-sm font-semibold">Learning interests<input name="interests" className={field} defaultValue={profile.interests} maxLength={350} placeholder="e.g. AI engineering, design systems" /></label><fieldset className="mt-4"><legend className="text-sm font-semibold">Cover design</legend><div className="mt-2 flex flex-wrap gap-2">{(Object.keys(coverVariants) as Array<keyof typeof coverVariants>).map((variant) => <button key={variant} type="button" aria-pressed={coverVariant === variant} onClick={() => setCoverVariant(variant)} className={'h-9 w-14 rounded-lg border-2 bg-gradient-to-br ' + coverVariants[variant] + (coverVariant === variant ? ' border-teal-800 ring-2 ring-teal-200' : ' border-transparent')}><span className="sr-only">{variant} cover</span></button>)}</div></fieldset><p className="mt-2 text-xs leading-relaxed text-stone-600">Security and account controls stay separate in Settings.</p><div className="mt-auto pt-4"><button className={button} disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button></div></div>
    </form>}

    <nav aria-label="Profile sections" className="flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-line bg-surface/80 p-1 shadow-sm">
      {tabs.map((tab) => <Link key={tab.id} to={tab.id === 'overview' ? '/learn/profile' : '?tab='+tab.id} aria-current={activeTab === tab.id ? 'page' : undefined} className={'inline-flex min-h-10 shrink-0 items-center rounded-xl px-3 text-sm font-semibold transition-colors ' + (activeTab === tab.id ? 'bg-[#194d40] text-white shadow-sm' : 'text-stone-600 hover:bg-stone-100 hover:text-ink')}>{tab.label}</Link>)}
    </nav>

    <ErrorMessage error={home.error ?? courses.error} />
    {(activeTab === 'overview' || activeTab === 'activity') && <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(17rem,0.8fr)]">
      <div className="space-y-5">
        {activeTab === 'overview' && <>
          <section className={card + ' overflow-hidden'}><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Continue learning</p><h2 className="mt-1 font-serif text-2xl">Your next useful step</h2></div><Link className="text-sm font-semibold text-teal-800" to="/learn/courses">View all courses <ExternalLink className="inline" size={14} aria-hidden="true" /></Link></div>
            {nextCourse ? <div className="mt-4 flex flex-wrap items-center gap-4 rounded-2xl bg-stone-100 p-3"><BookCover title={nextCourse.title} /><div className="min-w-0 flex-1"><h3 className="font-serif text-xl leading-tight">{nextCourse.title}</h3><p className="mt-1 text-sm text-stone-600">{nextCourse.completed_modules} of {nextCourse.total_modules} modules complete</p><ModuleMeter title={nextCourse.title} done={nextCourse.completed_modules} total={nextCourse.total_modules} /></div><Link className={button + ' gap-2'} to={`/learn/courses/${nextCourse.id}/modules/${nextCourse.completed_modules + 1}`}><span className="sr-only sm:not-sr-only">{nextCourse.completed_modules ? 'Resume' : 'Start course'}</span><ChevronRight size={16} aria-hidden="true" /></Link></div> : <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-stone-100 p-4"><p className="max-w-md text-sm leading-relaxed text-stone-700">Your next course can become the anchor for this learning portfolio.</p><Link className={button} to="/learn">Explore courses</Link></div>}
          </section>
          <section className={card}><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Activity rhythm</p><h2 className="mt-1 font-serif text-2xl">A record of showing up</h2></div><Link className="text-sm font-semibold text-teal-800" to="/learn/daily">Daily challenge <ChevronRight className="inline" size={15} aria-hidden="true" /></Link></div><ActivityHeatmap days={home.data?.days ?? []} /></section>
        </>}
        {activeTab === 'activity' && <ActivityTimeline recent={home.data?.recent ?? []} />}
      </div>
      <div className="space-y-5">
        <section className={card}><div className="flex items-center justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Featured wins</p><h2 className="mt-1 font-serif text-2xl">Achievements</h2></div><button className="text-sm font-semibold text-teal-800" onClick={() => chooseTab('achievements')}>See all <ChevronRight className="inline" size={15} aria-hidden="true" /></button></div>{profile.achievements.length ? <ul className="mt-4 grid gap-2">{profile.achievements.slice(0, 3).map((achievement) => <AchievementBadge key={achievement} title={achievement} unlocked detail="verified by learning activity" />)}</ul> : <p className="mt-3 text-sm leading-relaxed text-stone-600">Complete a challenge or course milestone to start your collection.</p>}</section>
        <section className={card + ' !bg-[#173f35] text-white'}><p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-100/75">Learning identity</p><h2 className="mt-2 font-serif text-2xl">Level {profile.level}</h2><p className="mt-1 text-sm text-emerald-50/75">{profile.xp} XP earned from verified practice, challenges and completions.</p><div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-[#d5eea4]" style={{ width: `${Math.min(100, profile.xp % 100)}%` }} /></div><p className="mt-2 text-xs text-emerald-100/65">{100 - (profile.xp % 100)} XP to the next level</p></section>
      </div>
    </section>}

    {activeTab === 'courses' && (courses.isPending ? <Skeletons label="Loading courses…"/> : courses.data && <CourseCollection courses={enrolled} />)}
    {activeTab === 'achievements' && <section className={card}><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Verified milestones</p><h2 className="mt-1 font-serif text-3xl">Achievements</h2><p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-600">Badges unlock only when the underlying learning activity is recorded by AI EduDtro.</p><ul className="mt-5 grid gap-3 sm:grid-cols-2">{achievementCriteria.map(([title, detail]) => <AchievementBadge key={title} title={title} detail={detail} unlocked={profile.achievements.includes(title)}/>)}<AchievementBadge title="Learning streak" detail="Maintain a current seven-day streak" unlocked={(home.data?.streak ?? 0) >= 7}/></ul></section>}
    {activeTab === 'certificates' && <CertificateCollection certificates={profile.certificates} />}

    {activeTab === 'overview' && !!profile.projects.length && <section className={card}><h2 className="font-serif text-2xl">Reviewed projects</h2><ul className="mt-2 divide-y divide-line">{profile.projects.map(project=><li key={project.id}><Link className="flex min-h-10 items-center justify-between gap-2 font-semibold text-teal-800" to={'/learn/projects/'+project.id}>{project.title}<ChevronRight size={16}/></Link></li>)}</ul></section>}
    {activeTab !== 'activity' && <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4 text-sm text-stone-600"><p>Private profile · Account and system preferences stay in Settings.</p><div className="flex flex-wrap gap-4"><Link className="font-semibold text-teal-800" to="/learn/profile/preferences">Learning preferences</Link><a className="font-semibold text-teal-800" download="AI EduDtro learning progress.json" href="/api/v1/workspace/portfolio/export"><Download className="inline" size={14} aria-hidden="true" /> Export progress</a></div></footer>}
  </div>;
}

function ActivityHeatmap({ days }: { days: Model<'HomeData'>['days'] }) {
  return <div className="mt-4"><div className="grid grid-cols-14 gap-1.5 sm:grid-cols-28">{days.map((day) => <div key={day.day} title={`${day.day} · ${day.attempts} learning submissions`} className={'aspect-square rounded-sm ' + (day.attempts > 2 ? 'bg-teal-800' : day.attempts ? 'bg-teal-400' : 'bg-stone-200')}><span className="sr-only">{day.day}: {day.attempts} submissions</span></div>)}</div><div className="mt-3 flex items-center justify-between text-xs text-stone-600"><span>Less activity</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-sm bg-stone-200" /><i className="size-2 rounded-sm bg-teal-400" /><i className="size-2 rounded-sm bg-teal-800" />More activity</span></div></div>;
}

function ActivityTimeline({ recent }: { recent: Model<'HomeData'>['recent'] }) {
  return <section className={card}><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Recent activity</p><h2 className="mt-1 font-serif text-3xl">Your learning trail</h2>{recent.length ? <ol className="mt-5 divide-y divide-line">{recent.map((item) => <li key={`${item.course_id}-${item.number}`} className="flex items-start gap-3 py-3 first:pt-0"><span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-800"><BookOpen size={15} aria-hidden="true" /></span><div className="min-w-0 flex-1"><Link className="font-semibold text-teal-800" to={`/learn/courses/${item.course_id}/modules/${item.number}`}>{item.title}</Link><p className="text-sm text-stone-600">Module {item.number} · {item.course_title}</p></div><ChevronRight size={16} className="mt-1 shrink-0 text-ink/45" aria-hidden="true" /></li>)}</ol> : <p className="mt-4 text-sm text-stone-600">Start a lesson to begin your learning trail.</p>}</section>;
}

function CourseCollection({ courses }: { courses: EnrolledCourse[] }) {
  return <section><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Learning journey</p><h2 className="mt-1 font-serif text-3xl">My courses</h2></div><Link className={button} to="/learn">Explore catalog</Link></div>{courses.length ? <ul className="mt-4 grid gap-3 sm:grid-cols-2">{courses.map((course) => <li key={course.id} className={courseSurface + ' flex flex-col'}><div className="flex items-center gap-3 p-3"><BookCover title={course.title} /><div className="min-w-0 flex-1"><h3 className="font-serif text-xl leading-tight">{course.title}</h3><p className="mt-1 text-xs text-stone-600">{course.completed_modules} of {course.total_modules} modules complete</p><ModuleMeter title={course.title} done={course.completed_modules} total={course.total_modules} /></div></div><div className="mt-auto flex items-center justify-between gap-2 border-t border-line px-3 py-2"><span className="text-xs font-semibold uppercase tracking-wide text-stone-600">{course.completed_modules >= course.total_modules ? 'Completed' : course.completed_modules ? 'In progress' : 'Not started'}</span><Link className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-teal-800" to={`/learn/courses/${course.id}`}>{course.completed_modules >= course.total_modules ? 'Review' : 'Open course'}<ChevronRight size={15} aria-hidden="true" /></Link></div></li>)}</ul> : <div className={card + ' mt-4'}><p className="text-sm text-stone-600">You have not enrolled in a course yet. Start with a fixed course edition and build your learning trail.</p><Link className={button + ' mt-4'} to="/learn">Browse courses</Link></div>}</section>;
}

function CertificateCollection({ certificates }: { certificates: Model<'Portfolio'>['certificates'] }) {
  return <section><p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-800">Verified credentials</p><h2 className="mt-1 font-serif text-3xl">Certificates</h2>{certificates.length ? <ul className="mt-4 grid gap-4 sm:grid-cols-2">{certificates.map((certificate) => <li key={certificate.id} className="relative overflow-hidden rounded-2xl border border-emerald-900/20 bg-[#173f35] p-5 text-white shadow-[0_12px_28px_rgb(23_63_53_/_0.18)]"><div aria-hidden="true" className="absolute -right-10 -top-10 size-32 rounded-full border border-emerald-100/20" /><Award size={22} className="text-[#d5eea4]" aria-hidden="true" /><h3 className="mt-8 font-serif text-2xl leading-tight">{certificate.title}</h3><p className="mt-2 text-sm text-emerald-50/75">Course completion verified by AI EduDtro.</p><Link className="mt-5 inline-flex min-h-9 items-center gap-2 rounded-lg bg-[#d5eea4] px-3 text-sm font-semibold text-[#17382c]" to={`/learn/courses/${certificate.id}/certificate`}>View certificate <ExternalLink size={14} aria-hidden="true" /></Link></li>)}</ul> : <div className={card + ' mt-4'}><p className="text-sm text-stone-600">Certificates appear here after you pass a course final. Your progress and assessment history remain private.</p><Link className={button + ' mt-4'} to="/learn/courses">Continue learning</Link></div>}
  </section>;
}
