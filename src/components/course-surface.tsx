import { Aperture, Compass, Orbit } from 'lucide-react';

const editions = [
  { color: 'bg-[#275a52] text-[#d9f5b5]', mark: Orbit },
  { color: 'bg-[#4d466d] text-[#f0dfff]', mark: Aperture },
  { color: 'bg-[#834d38] text-[#ffe4ab]', mark: Compass },
];

export function BookCover({title}:{title:string}) {
  // Each title keeps its binding as learners filter or reorder the shelf.
  const hue = Array.from(title).reduce((sum, letter) => sum + letter.codePointAt(0)!, 0);
  const {color, mark: Mark} = editions[hue % editions.length];
  return <span aria-hidden="true" className="grid h-20 w-16 shrink-0 place-items-center [perspective:260px]">
    <span className={'relative grid h-16 w-11 place-items-center rounded-r-[4px] border border-black/15 shadow-[2px_2px_0_#efe3c7,3px_3px_0_#968d7b,4px_4px_0_#ddd2b9,5px_6px_0_#162b2a33] [transform:rotateY(-19deg)_rotateZ(-7deg)] motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:[transform:rotateY(-7deg)_rotateZ(-3deg)] '+color}>
      <i className="absolute inset-y-0 left-1 w-px bg-white/30"/>
      <i className="absolute inset-x-2 top-2 h-px bg-current opacity-50"/>
      <Mark size={24} strokeWidth={1.3} className="ml-1"/>
      <i className="absolute bottom-2 left-3 h-0.5 w-3 bg-current opacity-70"/>
    </span>
  </span>;
}

export function ModuleMeter({title,done,total}:{title:string;done:number;total:number}) {
  return <span role="progressbar" aria-label={title+' progress'} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}
    className="block h-1.5 overflow-hidden rounded-full bg-line">
    <span className="block h-full rounded-full bg-[var(--workspace-field-focus)]" style={{width:(100*done/total)+'%'}}/>
  </span>;
}

export function EdgeLight(){
  return <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] overflow-hidden">
    <span className="hidden motion-safe:block absolute h-0.5 w-9 rounded-full bg-linear-to-r from-transparent via-[var(--workspace-field-focus)] to-[#bfeec8] [offset-path:inset(1px_round_12px)] motion-safe:animate-edge-travel"/>
  </span>;
}

export const courseSurface='group surface-lift relative min-w-0 rounded-xl border border-line bg-surface/95 shadow-[0_2px_0_var(--workspace-line)]';
