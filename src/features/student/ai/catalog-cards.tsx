import { ArrowUpRight, BookOpen, Route } from 'lucide-react';
import { Link } from 'react-router-dom';
import { catalog, catalogUrl } from './discover-catalog';

const bindings = ['bg-[#164c43]', 'bg-[#49486b]', 'bg-[#974b32]'];

export function AtlasCard({ path, index }: { path: typeof catalog[number]; index: number }) {
  return <Link to={catalogUrl(path.slug)} className="group flex h-full flex-col overflow-hidden rounded-xl border border-stone-300 bg-surface motion-safe:transition-[border-color] hover:border-teal-700">
    <div className={'relative isolate flex min-h-30 flex-col justify-between gap-4 overflow-hidden p-4 text-white ' + (index < 3 ? bindings[index] : 'bg-[#435450]')}>
      <div aria-hidden="true" className="pointer-events-none absolute -inset-10 -z-10 rotate-[-17deg] opacity-40 [background:repeating-radial-gradient(ellipse_at_90%_0%,transparent_0_12px,#ffffff55_13px,transparent_14px_21px)]" />
      <span className="flex items-center gap-2 text-xs font-medium"><Route size={16} aria-hidden="true" />{path.courses.length} courses</span>
      <h3 className="max-w-64 text-balance font-serif text-[1.7rem] leading-tight">{path.title}</h3>
    </div>
    <p className="flex-1 px-4 pt-4 text-sm leading-relaxed text-stone-700">{path.description}</p>
    <div className="m-4 flex items-center justify-between gap-2 border-t border-stone-200 pt-3 text-sm"><span><span className="block text-xs text-stone-600">First course</span><strong>{path.courses[0].title}</strong></span><ArrowUpRight size={16} className="shrink-0 text-teal-800" /></div>
  </Link>;
}

export function CourseBook({ course, index }: { course: { title: string; description: string; to: string; label: string }; index: number }) {
  return <Link to={course.to} className="group flex h-full flex-col items-start gap-3 rounded-xl border border-stone-300 bg-surface p-4 hover:border-teal-700 [perspective:900px]">
    <div className={'relative flex min-h-24 w-[96%] items-center gap-4 rounded-r-md py-3 pr-3 pl-7 text-white shadow-[2px_2px_0_#ebe4cf,3px_3px_0_#bdb7a9,5px_5px_0_#eee7d4] [transform:rotateY(-7deg)] motion-safe:transition-transform motion-safe:group-hover:[transform:rotateY(-2deg)_translateY(-2px)] ' + (index < 3 ? bindings[index] : 'bg-[#435450]')}>
      <span aria-hidden="true" className="absolute inset-y-0 left-2 w-1.5 border-x border-white/25 bg-black/15" />
      <h3 className="font-serif text-xl leading-tight">{course.title}</h3>
    </div>
    <p className="mt-1 flex-1 text-sm leading-relaxed text-stone-700 line-clamp-3">{course.description}</p>
    <span className="flex items-center gap-2 text-sm font-semibold text-teal-800"><BookOpen size={15} aria-hidden="true" />{course.label}</span>
  </Link>;
}
