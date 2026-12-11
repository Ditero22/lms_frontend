import { useState } from 'react';
import { Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const monthFormat=new Intl.DateTimeFormat(undefined,{month:'long',year:'numeric',timeZone:'UTC'});
const dateFormat=new Intl.DateTimeFormat(undefined,{dateStyle:'long',timeZone:'UTC'});

const states = {
  Open: 'bg-[#194d40] text-white',
  Archived: 'border border-line bg-stone-100 text-ink',
  Completed: 'bg-[#d7e9c6] text-[#214536]',
  'No edition': 'text-stone-600',
} as const;

export function ChallengeCalendar({days,completed,selected,today}:{days:string[];completed:string[];selected:string;today:string}) {
  const [month,setMonth]=useState(selected.slice(0,7));
  const [year,number]=month.split('-').map(Number);
  const start=new Date(Date.UTC(year,number-1,1));
  const offset=(start.getUTCDay()+6)%7;
  const length=new Date(Date.UTC(year,number,0)).getUTCDate();
  const published=new Set([...days,today,selected]);
  const earliest=Array.from(published).sort()[0].slice(0,7);
  const done=new Set(completed);
  const move=(delta:number)=>setMonth(new Date(Date.UTC(year,number-1+delta,1)).toISOString().slice(0,7));
  const control='grid size-9 place-items-center rounded-md border border-line hover:bg-stone-100 disabled:opacity-35';
  return <>
    <div className="my-3 flex items-center justify-between gap-2"><button aria-label="Previous month" className={control} disabled={month<=earliest} onClick={()=>move(-1)}><ChevronLeft size={16}/></button>
      <span aria-live="polite" className="font-semibold">{monthFormat.format(start)}</span>
      <button aria-label="Next month" className={control} disabled={month>=today.slice(0,7)} onClick={()=>move(1)}><ChevronRight size={16}/></button></div>
    <div className="grid grid-cols-7 gap-1 text-center text-xs text-stone-600">{['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=><span key={d}>{d}</span>)}</div>
    <div className="mt-2 grid grid-cols-7 gap-1 text-center text-sm tabular-nums">
      {Array.from({length:offset},(_,i)=><span key={'blank'+i}/>)}
      {Array.from({length},(_,i)=>{
        const day=month+'-'+String(i+1).padStart(2,'0');
        const label=dateFormat.format(new Date(day+'T12:00:00Z'));
        const status=done.has(day)?'Completed':day===today?'Open':'Archived';
        return published.has(day)?<Link key={day} to={'/learn/daily/'+day} aria-current={day===selected?'date':undefined}
          aria-label={label+', '+status} className={'relative grid min-h-8 place-items-center rounded-lg font-semibold hover:shadow-sm aria-[current=date]:ring-2 aria-[current=date]:ring-[var(--workspace-field-focus)] aria-[current=date]:ring-offset-1 '+states[status]}>
          {i+1}{status==='Completed' && <Check size={9} className="absolute right-0.5 bottom-0.5"/>}</Link>:
          <span key={day} aria-label={label+', No edition'} className={'grid min-h-8 place-items-center '+states['No edition']}>{i+1}</span>;
      })}
    </div>
    <ul aria-label="Calendar legend" className="mt-3 grid grid-cols-2 gap-x-2 gap-y-2 border-t border-line pt-3 text-xs">
      {(Object.keys(states) as (keyof typeof states)[]).map(status=><li key={status} className="flex items-center gap-2"><span aria-hidden="true" className={'grid size-4 place-items-center rounded '+states[status]}>{status==='Completed'?<Check size={12}/>:status==='No edition'?'–':null}</span>{status}</li>)}
    </ul>
  </>;
}
