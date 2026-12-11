import { useId } from 'react';

export type Answer = number | number[] | string;
export type AnswerMode = 'single' | 'multiple' | 'blank' | 'matching';
export const answered = (value:Answer | undefined) => value!==undefined &&
  (typeof value==='number' || (typeof value==='string'?value.trim().length>0:value.length>0 && value.every(n=>n>=0)));

export function ObjectiveAnswer({mode='single',options,left=[],value,onChange,disabled,label}:{
  mode?:AnswerMode;left?:readonly string[];options:readonly string[];value?:Answer;onChange:(answer:Answer)=>void;disabled?:boolean;label:string
}){
  const group=useId();
  if(mode==='blank')return <label className="block text-sm font-semibold">Fill in the blank
    <input autoComplete="off" disabled={disabled} maxLength={450} value={typeof value==='string'?value:''}
      onChange={e=>onChange(e.target.value)} className="mt-2 block min-h-10 w-full rounded-md border border-line bg-surface px-3 text-base font-normal"/></label>;
  const selected=Array.isArray(value)?value:[];
  if(mode==='matching')return <fieldset disabled={disabled} className="space-y-3"><legend className="mb-2 text-sm font-semibold">Match each term</legend>
    {left.map((term,i)=><div key={i} className="grid gap-1 text-sm font-semibold"><label htmlFor={group+i}>{term}</label>
      <select id={group+i} value={selected[i]??-1} className="rounded-md border border-line bg-surface p-2" onChange={e=>onChange(left.map((_,j)=>j===i?Number(e.target.value):selected[j]??-1))}>
        <option value={-1}>Choose a match</option>{options.map((o,j)=><option key={j} value={j} disabled={selected.includes(j)&&selected[i]!==j}>{o}</option>)}</select></div>)}</fieldset>;
  return <fieldset disabled={disabled} className="grid gap-2"><legend className="sr-only">{label}</legend>
    {mode==='multiple' && <p className="text-sm font-semibold text-teal-800">Select all that apply</p>}
    {options.map((text,i)=><label key={i} className="flex min-h-10 cursor-pointer items-center gap-3 rounded-lg border border-line px-3 py-2 has-checked:border-teal-700 has-checked:bg-stone-100">
      <input type={mode==='multiple'?'checkbox':'radio'} name={group} checked={mode==='multiple'?selected.includes(i):value===i}
        onChange={()=>onChange(mode==='multiple'?(selected.includes(i)?selected.filter(v=>v!==i):[...selected,i].sort((a,b)=>a-b)):i)} className="accent-teal-800"/>{text}</label>)}
  </fieldset>;
}
