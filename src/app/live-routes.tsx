import { useEffect, useRef, useState } from 'react';
import { Moon, Library, Compass, GraduationCap, Info, Layers3, LogOut, Settings, ChevronDown, Menu, ArrowLeft } from 'lucide-react';
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ApiError, type Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { ActionForm, card, ErrorMessage, Input, UserAvatar, avatarInitials } from '@/components/live-ui';
import { AmbientBackdrop } from '@/components/ambient-backdrop';

export function SignIn() {
  const { session, login } = useSession();
  const [needsCode, setNeedsCode] = useState(false);
  const location = useLocation();
  if (session) {
    const landing = session.role === 'admin' ? '/admin' : '/learn';
    const next = location.state?.from;
    const destination = typeof next === 'string' && (next === landing || next.startsWith(landing + '/')) ? next : session.role === 'student' ? '/learn/home' : landing;
    return <Navigate to={destination} replace />;
  }
  return <main className="grid min-h-svh content-start bg-[#f5f3ed] lg:grid-cols-[1.05fr_1fr] lg:content-stretch">
    <section className="relative isolate flex flex-col justify-between overflow-hidden bg-[#173e37] px-6 py-5 text-white sm:p-12 lg:p-16">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-semibold"><GraduationCap aria-hidden="true" /> AI EduDtro</div>
        <NavLink to="/about" className="rounded-lg px-2 py-1.5 text-sm font-semibold hover:bg-white/10">About</NavLink>
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute -inset-20 -z-10 -rotate-12 opacity-30 [background:repeating-radial-gradient(ellipse_at_110%_60%,transparent_0_17px,#b6d5bb88_18px,transparent_19px_32px)]" />
      <div className="my-5 max-w-lg lg:my-20">
        
        <p className="font-serif text-4xl leading-tight tracking-tight sm:text-6xl">Pick up where you left off.</p>
        <p className="mt-5 max-w-sm leading-relaxed text-teal-100">Return to a course, review a saved deck, or plan what to learn next.</p>
      </div>
    </section>
    <section className="flex items-center justify-center p-6 sm:p-12">
      <div className={card + ' w-full max-w-md'}>
        <h1 className="font-serif text-3xl tracking-tight">Sign in to AI EduDtro</h1>
        <p className="mb-6 mt-2 text-slate-600">Sign in with your learning account.</p>
        <ActionForm label="Sign in" action={async data => { try { await login(data); } catch (error) {
            if (error instanceof ApiError && error.status === 428) setNeedsCode(true);
            throw error;
          } }}>
          <Input name="email" label="Email address" type="email" autoComplete="username" />
          <Input name="password" label="Password" type="password" autoComplete="current-password" />
          {needsCode && <label className="grid gap-1 text-sm font-medium">Authenticator code<input name="code" autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} className="min-h-10 rounded-md border border-line bg-surface px-3"/></label>}
        </ActionForm>
      </div>
    </section>
  </main>;
}

export function Workspace({ role: requiredRole, reader = false }: { reader?: boolean; role?: 'admin' | 'student' }) {
  const { session, logout, request } = useSession();
  const queryClient=useQueryClient();
  const [savingTheme,setSavingTheme]=useState(false);
  const [dark,setDark]=useState(false);
  const location = useLocation();
  const [error, setError] = useState<unknown>();
  const [menu,setMenu]=useState(false);
  const [headerHidden,setHeaderHidden]=useState(false);
  useEffect(()=>{
    setHeaderHidden(false);
    let previous=window.scrollY;
    function onScroll(){
      const y=Math.max(0,window.scrollY);
      if(Math.abs(y-previous)<8 && y>0)return;
      setHeaderHidden(y>64 && y>previous);
      previous=y;
    }
    window.addEventListener('scroll',onScroll,{passive:true});
    return ()=>window.removeEventListener('scroll',onScroll);
  },[location.pathname]);
  const menuButton=useRef<HTMLButtonElement>(null);
  const menuArea=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    if(!menu)return;
    function closeOutside(e:PointerEvent){if(!menuArea.current?.contains(e.target as Node))setMenu(false);}
    function closeOnEscape(e:KeyboardEvent){if(e.key==='Escape'){setMenu(false);menuButton.current?.focus();}}
    document.addEventListener('pointerdown',closeOutside);
    document.addEventListener('keydown',closeOnEscape);
    return ()=>{document.removeEventListener('pointerdown',closeOutside);document.removeEventListener('keydown',closeOnEscape);};
  },[menu]);
  const portfolio=usePrivate<Model<'Portfolio'>>('/workspace/portfolio',menu && session?.role==='student');
  const prefs=usePrivate<Model<'Preferences'>>('/workspace/preferences', session?.role==='student');
  useEffect(()=>{setMenu(false);},[location.pathname]);
  useEffect(()=>{
    const media=window.matchMedia?.('(prefers-color-scheme: dark)');
    const apply=()=>{document.documentElement.dataset.theme=prefs.data?.theme==='dark' ||
      (prefs.data?.theme==='system' && media?.matches) ? 'dark':'light';setDark(document.documentElement.dataset.theme==='dark');};
    apply();
    media?.addEventListener('change',apply);
    return ()=>{media?.removeEventListener('change',apply);delete document.documentElement.dataset.theme;};
  },[prefs.data?.theme]);
  if (requiredRole && !session) return <Navigate to="/" replace state={{ from: location.pathname + location.search }} />;
  if (requiredRole && session && session.role !== requiredRole) return <Navigate replace to={session.role === 'admin' ? '/admin' : '/learn'} />;
  const role = session?.role;
  const tabs = !role ? [] : role === 'admin' ? [
    { to: '/admin', label: 'Administration', icon: Settings },
  ] : [
    { to: '/learn', label: 'Learn', icon: Compass },
    { to: '/learn/study', label: 'Practice', icon: Layers3 },
    { to: '/learn/profile', label: 'Profile', icon: GraduationCap },
  ];
  tabs.push({ to: '/about', label: 'About', icon: Info });
  if (role === 'student') tabs.push({ to: '/learn/courses', label: 'My learnings', icon: Library });
  const primary = tabs.filter(t=>['/admin','/learn','/learn/study'].includes(t.to));
  const [area, child] = location.pathname.split('/').filter(Boolean);
  const sections: Record<string, string> = {
    resources: 'study', expertise: 'courses', daily: 'courses', paths: 'classroom', grades: 'classroom', assignments: 'classroom', projects: 'profile',
    catalog: '', library: '', roadmaps: '', onboarding: '', build: 'courses', 'ai-engineering': '',
  };
  const section = sections[child] ?? child;
  const destination = area === 'learn' ? (section ? '/learn/' + section : '/learn')
    : area === 'terms' ? '/about' : '/' + area;
  function current(to: string) {
    return to === destination ? (to === location.pathname ? 'page' : 'location') : undefined;
  }
  const assessment=reader && /(?:\/assessments\/[^/]+|\/courses\/[^/]+\/final)\/?$/.test(location.pathname);
  async function toggleTheme(){
    if(!prefs.data || savingTheme)return;
    setSavingTheme(true);
    try {
      const theme=document.documentElement.dataset.theme==='dark'?'light':'dark';
      const saved=await request<Model<'Preferences'>>('/workspace/preferences','PUT',{...prefs.data,theme});
      queryClient.setQueryData(['private',session?.user_id,'/workspace/preferences'],saved);
    } catch(error){setError(error);} finally {setSavingTheme(false);}
  }
  const inMore = tabs.some(t => t.to === destination) && !primary.some(t => t.to === destination);
  const linkStyle='inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-100 hover:text-ink aria-[current]:bg-[#194d40] aria-[current]:text-white';
  return <div className="relative isolate min-h-svh overflow-x-clip bg-canvas text-ink">
    {!reader && <AmbientBackdrop />}
    <a className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-surface focus:p-3" href="#workspace-content">Skip to content</a>
    {assessment ? null : reader ? <header className="fixed inset-x-0 top-0 z-30 h-14 border-b border-line bg-surface print:hidden"><div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-8">
      <Link className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-teal-800" to="/learn/courses"><ArrowLeft size={16} aria-hidden="true"/>My learnings</Link>
      <span className="flex items-center gap-2 font-serif font-semibold"><GraduationCap size={17} aria-hidden="true"/>AI EduDtro</span>
    </div></header> : <header className={'z-20 sticky top-0 border-b border-line bg-surface/90 backdrop-blur-xl motion-safe:transition-transform motion-safe:duration-200 has-[:focus-visible]:translate-y-0 print:hidden '+(headerHidden && !menu?'-translate-y-full':'translate-y-0')}>
      <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-3 px-4 py-2 sm:px-8">
        <NavLink to={role==='admin'?'/admin':role?'/learn/home':'/'} className="flex min-h-11 shrink-0 items-center gap-2 font-serif text-xl font-bold">
          <span className="grid size-9 place-items-center rounded-xl bg-[#184d40] text-white"><GraduationCap size={22} aria-hidden="true"/></span>AI EduDtro
        </NavLink>
        <nav aria-label="Workspace" className="hidden items-center gap-1 md:flex">
          {primary.map(t=><Link key={t.to} aria-current={current(t.to)} to={t.to} className={linkStyle}>{t.label}</Link>)}
        </nav>
        <div ref={menuArea} className="relative">
          <button ref={menuButton} aria-label={session ? avatarInitials(session.display_name)+' Profile menu' : 'Menu'} aria-expanded={menu} aria-controls="workspace-menu" className={'group ' + (session ? 'inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface p-1 pr-2 transition-colors hover:border-teal-700 hover:bg-surface' : linkStyle) + (inMore?' md:bg-stone-100':'')} onClick={()=>setMenu(!menu)}>
            {session?<><UserAvatar name={session.display_name} src={portfolio.data?.avatar_data}/><ChevronDown size={14} className="text-stone-600 transition-transform group-aria-expanded:rotate-180"/></>:<Menu size={17}/>}{!session && <span>Menu</span>}
          </button>
          <div id="workspace-menu" hidden={!menu} className="absolute right-0 top-full mt-2 max-h-[75svh] w-72 overflow-auto rounded-2xl border border-line bg-surface p-2 shadow-[0_18px_50px_rgb(19_55_47_/_0.18)]">
            {session && <div className="mb-1 flex items-center gap-3 border-b border-line px-3 py-3"><UserAvatar name={session.display_name} src={portfolio.data?.avatar_data} size="md"/><div className="min-w-0"><p className="truncate font-semibold">{session.display_name}</p><p className="truncate text-xs text-stone-600">{session.email}</p></div></div>}
            <nav aria-label="Profile destinations" className="grid">
              {tabs.map(({to,label,icon:Icon})=> <div key={to} className="contents">{role==='student' && to==='/about' && <button type="button" disabled={savingTheme || !prefs.data} className={linkStyle} onClick={()=>void toggleTheme()}><Moon size={16}/>Switch to {dark?'light':'dark'} mode</button>}<Link key={to} aria-current={current(to)} to={to} onClick={()=>setMenu(false)}
                className={linkStyle+(primary.some(t=>t.to===to)?' md:hidden':'')}><Icon size={16}/>{label}</Link></div>)}
            </nav>
            {session?<div className="mt-1 border-t border-line pt-2"><button className={linkStyle} onClick={()=>void logout().catch(setError)}><LogOut size={16}/>Sign out</button></div>:
              <NavLink className={linkStyle} to="/">Sign in</NavLink>}
          </div>
        </div>
      </div>
      <ErrorMessage error={error}/>
    </header>}
    <main id="workspace-content" className={assessment?"min-h-svh w-full bg-surface":reader?"w-full min-w-0 px-4 pb-6 pt-20 sm:px-8 print:p-0":"relative z-10 mx-auto w-full min-w-0 max-w-7xl px-4 py-6 sm:px-8 lg:py-8"}><Outlet/></main>
  </div>;
}
