import { useId, useState, type ReactNode } from 'react';

export function DiscoverShelf({title,children,count}:{title:string;children:ReactNode;count:number}) {
  const id=useId();
  const [expanded,setExpanded]=useState(false);
  return <section aria-labelledby={id}>
    <header className="mb-2 flex items-baseline gap-3"><h2 id={id} className="font-serif text-3xl">{title}</h2>
      <span className="text-sm tabular-nums text-stone-600">{count}</span>{count>3 && <button aria-expanded={expanded} aria-controls={id+'-items'} onClick={()=>setExpanded(!expanded)} className="ml-auto min-h-10 text-sm font-semibold text-teal-800">{expanded?'Show featured':title==='Published courses'?'See all courses':'See all '+title.toLowerCase()}</button>}</header>
    <ul id={id+'-items'} tabIndex={0} aria-labelledby={id} className={expanded?'grid gap-3 sm:grid-cols-2 lg:grid-cols-3':"grid snap-x snap-mandatory auto-cols-[82%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain pt-1 pb-3 [scrollbar-width:thin] sm:auto-cols-[calc((100%_-_0.75rem)/2)] lg:auto-cols-[calc((100%_-_1.5rem)/3)] [&>li]:min-w-0 [&>li]:snap-start"}>
      {children}
    </ul>
  </section>;
}
