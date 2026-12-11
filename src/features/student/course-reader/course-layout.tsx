import { useState } from 'react';
import { BookOpen, Check, ChevronDown, List, LockKeyhole } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useMatch, useParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate } from '@/auth/session';
import { ErrorMessage } from '@/components/live-ui';
import { Skeletons } from '../ai/study-components';

import { ReadingStatus } from './reading-status';
import { moduleLinks } from './module-links';

function ModuleContents({module,base,close}:{module:Model<'ModuleOutline'>;base:string;close:()=>void}) {
  const location=useLocation();
  const {courseId}=useParams();
  const lesson=usePrivate<Model<'LessonView'>>('/ai-learning/courses/'+courseId+'/modules/'+module.number);
  const params=new URLSearchParams(location.search);
  const page=Number(params.get('page')) || (lesson.data?.resume_page ?? module.resume_page)+1;
  const selected='?page='+page;
  const groups:{title:string|null; items:ReturnType<typeof moduleLinks>}[]=[];
  for(const item of moduleLinks(module)){
    const title=item.lesson_title??null;
    if(!groups.length||groups[groups.length-1].title!==title)groups.push({title,items:[]});
    groups[groups.length-1].items.push(item);
  }
  return <ul aria-label="Topics and assessments" className="mb-2 ml-3 border-l border-line pl-2">{groups.map((group,i)=>{
    const links=group.items.map(item=><li key={item.query}>
      <Link to={base+item.query} aria-current={selected===item.query?'page':undefined} onClick={close}
        className="block rounded px-2 py-2 text-sm hover:bg-stone-100 aria-[current=page]:bg-stone-100 aria-[current=page]:font-bold">
        {item.kind!=='assessment' && <span className="mr-1 inline-flex align-middle"><ReadingStatus read={Boolean(item.completed)} compact/></span>}
        {item.number&&<span className="mr-1 text-xs tabular-nums">{item.number} </span>}{item.title}
      </Link></li>);
    return group.title?<li key={i}><details open={group.items.some(t=>selected===t.query)}>
      <summary className="cursor-pointer py-2 text-sm font-semibold">{group.title}</summary><ul>{links}</ul></details></li>:links;
  })}</ul>;
}

export function CourseLayout(){
  const {courseId,pathId}=useParams();
  const moduleRoute=useMatch('/learn/courses/:courseId/modules/:number');
  const generated=usePrivate<Model<'CourseOutline'>>('/ai-learning/courses/'+courseId,!!courseId);
  const classroom=usePrivate<Model<'Path'>>('/learning-paths/'+pathId,!!pathId);
  const lessons=usePrivate<Model<'Module'>[]>('/learning-paths/'+pathId+'/modules',!!pathId);
  const base=courseId?'/learn/courses/'+courseId:'/learn/paths/'+pathId;
  const location=useLocation();
  const [openAt,setOpenAt]=useState('');
  const expanded=openAt===location.key;
  const title=courseId?generated.data?.title:classroom.data?.title;
  const modules=courseId?generated.data?.modules.map(m=>({position:m.number,title:m.title,key:m.number,locked:m.locked,done:m.complete})):
    lessons.data?.map(m=>({position:m.position,title:m.title,key:m.id,locked:m.state==='locked',done:m.state==='completed'}));
  const error=courseId?generated.error:classroom.error||lessons.error;
  const link='flex min-h-10 items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-stone-100 aria-[current=page]:bg-[#194d40] aria-[current=page]:text-white';
  return <div className="grid items-start gap-5 lg:pl-64 print:pl-0 print:block">
    <aside aria-label="Course navigation" className="rounded-xl border border-line bg-surface p-3 lg:fixed lg:bottom-0 lg:left-0 lg:top-14 lg:w-64 lg:overflow-y-auto lg:overscroll-contain lg:rounded-none lg:border-y-0 lg:border-l-0 print:hidden">
      <button aria-expanded={expanded} aria-controls="course-links" onClick={()=>setOpenAt(expanded?'':location.key)}
        className="flex min-h-10 w-full items-center justify-between gap-2 text-sm font-semibold lg:hidden"><span className="flex items-center gap-2"><List size={17}/>Course menu</span><ChevronDown size={16}/></button>
      <nav id="course-links" aria-label="Selected course" className={(expanded?'block':'hidden')+' lg:block'}>
        {error?<ErrorMessage error={error}/>:!title||!modules?<Skeletons label="Loading course menu…"/>:<>
          <p className="border-b border-line px-2 pb-3 font-serif text-lg font-semibold">{title}</p>
          <NavLink to={base} end className={link+' mt-2'} onClick={()=>setOpenAt('')}><BookOpen size={16}/>Course overview</NavLink>
          <ol className="my-2">{modules.map(m=><li key={m.key}>{m.locked?
            <span className="flex min-h-10 items-center gap-2 px-2 py-1.5 text-sm text-stone-600"><LockKeyhole size={14} className="shrink-0"/><span><span className="sr-only">Locked module </span>{m.position}. {m.title}</span></span>:
            <NavLink to={base+'/modules/'+m.key} className={link} onClick={()=>setOpenAt('')}>{m.done&&<Check aria-label="Completed" size={15} className="shrink-0"/>}{m.position}. {m.title}</NavLink>}
            {generated.data && !m.locked && moduleRoute?.params.number===String(m.position) &&
              <ModuleContents module={generated.data.modules.find(item=>item.number===m.position)!} base={base+'/modules/'+m.key} close={()=>setOpenAt('')}/>}</li>)}</ol>
          {courseId && (modules.length>0 && modules.every(m=>m.done)?<NavLink to={base+'/final'} className={link} onClick={()=>setOpenAt('')}>Course final</NavLink>:
            <span className="flex items-center gap-2 border-t border-line px-2 pt-3 text-sm text-stone-600"><LockKeyhole size={14}/>Course final<span className="sr-only"> locked</span></span>)}
        </>}
      </nav>
    </aside>
    <div className="mx-auto w-full min-w-0 max-w-5xl"><Outlet/></div>
  </div>;
}
