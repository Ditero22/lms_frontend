import { useState } from 'react';
import type { Model } from '@/api/client';

function Section({block}:{block:Model<'Block'>}){
  const lines=block.body.split('\n').map(line=>line.trim()).filter(Boolean);
  if(block.heading==='Video walkthrough' && /^\/lesson-videos\/[a-z0-9-]+\.mp4$/.test(block.body)){
    return <video controls playsInline preload="metadata" aria-label="Narrated worked example"
      className="aspect-video w-full rounded-xl bg-[#143c35]" src={block.body}>
      <track kind="captions" srcLang="en" label="English" src={block.body.replace(/\.mp4$/,'.vtt')}/>
    </video>;
  }
  if(block.heading==='Further reading' && /^https:\/\/[^\s]+$/.test(block.body)){
    try {
      const source = new URL(block.body);
      return <a className="break-words font-semibold text-teal-800 underline" href={source.href}
        target="_blank" rel="noopener noreferrer">{source.hostname.replace(/^www\./,'')} · Open reference</a>;
    } catch { /* Show the stored text if an older edition has an invalid link. */ }
  }
  if(block.kind==='code'){
    const tokens=block.body.split(/(#[^\n]*|\/\/[^\n]*|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b(?:def|return|for|in|if|else|const|let|function|class|import|SELECT|FROM|WHERE|GROUP BY|true|false|None|\d+)\b)/g);
    return <pre className="overflow-x-auto rounded-lg bg-[#163b35] p-4 text-sm leading-relaxed text-white"><code>{tokens.map((t,i)=><span key={i} className={i%2===0?'':/^['"]/.test(t)?'text-amber-200':'text-emerald-200'}>{t}</span>)}</code></pre>;
  }
  if(block.kind==='equation')return <pre className="max-w-full overflow-x-auto rounded-lg bg-[#163b35] p-4 text-sm leading-relaxed text-white"><code>{block.body}</code></pre>;
  if(block.kind==='diagram')return <ol className="flex flex-wrap gap-2">{lines.map((l,i)=><li key={i} className="rounded-md border border-line px-3 py-2 text-sm">{i>0&&<span aria-hidden="true">→ </span>}{l}</li>)}</ol>;
  if(block.kind==='steps')return <ol className="list-decimal space-y-1 pl-6">{lines.map((line,i)=><li key={i}>{line.replace(/^\d+[.)]\s*/, '')}</li>)}</ol>;
  if(block.kind==='comparison' && lines.some(l=>/[^\s|:\-]/.test(l)) && lines.length>1 && lines.every(l=>l.includes('|'))){
    const rows=lines.filter(l=>!/^[\s:|\-]+$/.test(l)).map(l=>l.replace(/^\||\|$/g,'').split('|'));
    return <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr>{rows[0].map((v,i)=><th className="border-b border-line p-2" key={i}>{v}</th>)}</tr></thead>
      <tbody>{rows.slice(1).map((r,i)=><tr key={i}>{r.map((v,n)=><td className="border-b border-line p-2" key={n}>{v}</td>)}</tr>)}</tbody></table></div>;
  }
  if(block.kind==='tip'||block.kind==='warning'||block.kind==='definition'||block.kind==='activity')return <aside className="border-l-2 border-teal-700 bg-stone-100 px-4 py-3"><p className="mb-1 text-xs font-semibold uppercase text-teal-800">{block.kind}</p><p className="whitespace-pre-wrap">{block.body}</p></aside>;
  return <p className="whitespace-pre-wrap leading-relaxed">{block.body}</p>;
}

function Check({check}:{check:Model<'PageCheck'>}){
  const [selected,setSelected]=useState<number>();
  return <fieldset className="my-4 space-y-2 rounded-lg bg-stone-100 p-4"><legend className="px-1 text-sm font-semibold">Knowledge check</legend>
    <p>{check.prompt}</p><div className="flex flex-wrap gap-2">{check.choices.map((c,i)=><button type="button" key={i} aria-pressed={i===selected} className="rounded-md border border-line bg-surface px-3 py-2 text-sm aria-pressed:border-teal-700" onClick={()=>setSelected(i)}>{c}</button>)}</div>
    {selected!==undefined&&<p role="status" className="text-sm"><strong>{selected===check.correct?'Correct.':'Try again.'}</strong> {check.explanation}</p>}</fieldset>;
}

export function LearningContent({page}:{page:Model<'TopicPage'>}){
  const [showSolution, setShowSolution] = useState(false);
  const blocks = page.sections ?? [];
  const solutionStart = page.kind === 'practice'
    ? blocks.findIndex(block => block.heading === 'Worked solution'
      || (blocks[0]?.heading === 'Starting query' && block.heading === 'Run in SQLite'))
    : -1;
  return <div className="max-w-prose space-y-5">{page.lesson_title&&<p className="text-sm font-semibold text-teal-800">{page.lesson_title}</p>}
    <p className="whitespace-pre-wrap leading-relaxed">{page.text}</p>
    {blocks.map((block,i)=><section key={i} hidden={solutionStart >= 0 && i > solutionStart && !showSolution}>
      {i === solutionStart && <button type="button" aria-expanded={showSolution} className="rounded-lg border border-line px-3 py-2 text-sm font-semibold text-teal-800" onClick={() => setShowSolution(!showSolution)}>
        {showSolution ? 'Hide worked solution' : 'Show worked solution'}
      </button>}
      <div hidden={i === solutionStart && !showSolution}><h3 className="mb-2 text-lg font-semibold">{block.heading}</h3><Section block={block}/></div></section>)}
    {page.example&&<section className="border-l-2 border-teal-600 pl-4"><h3 className="mb-1 font-semibold">Worked example</h3><p className="whitespace-pre-wrap leading-relaxed">{page.example}</p></section>}
    {page.takeaway&&<section><h3 className="font-semibold">Key takeaway</h3><p>{page.takeaway}</p></section>}
    {page.checks?.map((check,i)=><Check key={i} check={check}/>)}</div>;
}
