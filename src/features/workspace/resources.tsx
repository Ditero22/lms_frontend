import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, card, ErrorMessage, field, pageTitle } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

const base='/workspace/library';
const quiet='min-h-9 px-2 text-sm font-semibold text-teal-800 underline';

export function Resources(){
  const {docId}=useParams();
  const [params]=useSearchParams();
  const library=params.get('view')==='documents';
  if(docId)return <DocumentReader key={docId} id={docId}/>;
  return library?<div className="space-y-3"><Link to="/learn/study" className="inline-flex min-h-9 items-center text-sm font-semibold text-teal-800">Back to study tools</Link><ResourceLibrary/></div>:<Navigate replace to="/learn/study?kind=reviewer"/>;
}

function ResourceLibrary(){
  const [section,setSection]=useState('Documents');
  const docs=usePrivate<Model<'DocumentSummary'>[]>(base+'/documents');
  const saved=usePrivate<Model<'BookmarkView'>[]>(base+'/bookmarks');
  const [query,setQuery]=useState('');
  const found=usePrivate<Model<'Resource'>[]>(base+'/discover?query='+encodeURIComponent(query),!!query);
  const [busy,setBusy]=useState(false);
  const {request}=useSession();
  const toast=useToast();
  const navigate=useNavigate();
  async function upload(e:FormEvent<HTMLFormElement>){
    e.preventDefault(); const body=new FormData(e.currentTarget);setBusy(true);
    try {const doc=await request<Model<'DocumentSummary'>>(base+'/documents','POST',body);navigate('/learn/resources/'+doc.id);}
    catch { /* The shared client announces errors. */ } finally {setBusy(false);}
  }
  async function bookmark(data:object){
    try {await request(base+'/bookmarks','POST',data);await saved.refetch();toast('success','Resource saved.');}catch { /* Keep the search results. */ }
  }
  return <div className="mx-auto max-w-4xl space-y-4"><header><h1 className={pageTitle}>Reading library</h1></header>
    <nav aria-label="Reading library sections" className="flex flex-wrap gap-1 border-b border-line pb-3">{['Documents','Reference search','Collections'].map(tab=><button key={tab} aria-pressed={tab===section} className="min-h-10 rounded-md px-3 text-sm font-semibold aria-pressed:bg-[#194d40] aria-pressed:text-white" onClick={()=>setSection(tab)}>{tab}</button>)}</nav>
    <div><section hidden={section!=='Documents'} className={card}><h2 className="mb-3 font-serif text-2xl">Your documents</h2>
      <form onSubmit={upload} className="space-y-2"><label>Add learning material<input required name="file" type="file" accept=".pdf,.docx,.md,.txt,.py,.js,.ts,.sql,.java,.css,.json,.go,.rs" className={field}/></label>
      <p className="text-xs">PDF, Word, Markdown, text or source code · up to 10 MiB</p><button disabled={busy} className={button}>Add document</button></form>
      {busy && <Skeletons label="Indexing document passages…"/>}{docs.error?<ErrorMessage error={docs.error}/>:!docs.data?<Skeletons label="Opening documents…"/>:docs.data.length?docs.data.map(d=><Link key={d.id} className="mt-3 block border-t border-line pt-2 underline" to={'/learn/resources/'+d.id}>{d.name} · {d.passages} passages</Link>):<p className="mt-4 text-sm">Upload a document to build your library.</p>}</section>
      <section hidden={section!=='Reference search'} className={card}><h2 className="mb-3 font-serif text-2xl">Find references</h2><form onSubmit={e=>{e.preventDefault();setQuery(String(new FormData(e.currentTarget).get('query')).trim());}}><label>Search documentation<input required name="query" minLength={2} maxLength={200} className={field}/></label><button className={button+' mt-2'}>Search references</button></form>
        {query && (found.error?<ErrorMessage error={found.error}/>:!found.data?<Skeletons label="Searching references…"/>:found.data.length?found.data.map(r=><div className="mt-2 flex flex-wrap justify-between gap-2 border-t border-line py-2" key={r.url}><a className="underline" href={r.url} target="_blank" rel="noreferrer">{r.title}</a><button className={quiet} onClick={()=>void bookmark(r)}>Save</button></div>):<p>No references matched this search.</p>)}</section></div>
    <section hidden={section!=='Collections'} className={card}><h2 className="font-serif text-2xl">Reading collections</h2><details className="my-3"><summary className="cursor-pointer">Save a link</summary><form className="mt-3 grid gap-2 sm:grid-cols-3" onSubmit={e=>{e.preventDefault();void bookmark(Object.fromEntries(new FormData(e.currentTarget)));}}>
      {['Title','URL','Collection'].map(label=><label key={label}>{label}<input className={field} name={label.toLowerCase()} required type={label==='URL'?'url':'text'} defaultValue={label==='Collection'?'Reading list':''}/></label>)}<button className={button}>Save reference</button></form></details>
      {saved.error?<ErrorMessage error={saved.error}/>:!saved.data?<Skeletons label="Opening collections…"/>:saved.data.length?saved.data.map(r=><div className="flex items-center justify-between gap-2 border-t border-line py-2" key={r.id}><span><small>{r.collection}</small><a className="block underline" href={r.url} target="_blank" rel="noreferrer">{r.title}</a></span><button className={quiet} onClick={async()=>{try {await request(base+'/bookmarks/'+r.id,'DELETE');await saved.refetch();}catch { /* Shared error toast. */ }}}>Remove</button></div>):<p>Save your first reference to start a collection.</p>}</section></div>;
}

function DocumentReader({id}:{id:string}){
  const [query,setQuery]=useState('');
  const path=base+'/documents/'+id;
  const doc=usePrivate<Model<'DocumentDetail'>>(path+'?query='+encodeURIComponent(query));
  const {request}=useSession();
  const [busy,setBusy]=useState(false);
  const navigate=useNavigate();
  async function generate(e:FormEvent<HTMLFormElement>){
    e.preventDefault();const data=Object.fromEntries(new FormData(e.currentTarget));setBusy(true);
    try {const set=await request<Model<'StudySet'>>(path+'/practice','POST',{...data,count:Number(data.count)});navigate('/learn/study/'+set.id);}catch { /* Keep the focus and settings. */ }finally{setBusy(false);}
  }
  return <div className="max-w-3xl space-y-4"><Link className={quiet} to="/learn/resources?view=documents">Document library</Link><h1 className={pageTitle}>{doc.data?.name || 'Document passages'}</h1>
    <form className={card} onSubmit={e=>{e.preventDefault();setQuery(String(new FormData(e.currentTarget).get('query')).trim());}}><label>Find relevant passages<input name="query" className={field} maxLength={450} placeholder="What concept are you studying?"/></label><button className={button+' mt-2'}>Find passages</button></form>
    {doc.error?<ErrorMessage error={doc.error}/>:!doc.data?<Skeletons label="Retrieving passages…"/>:<section className={card}><h2 className="font-serif text-2xl">{query?'Relevant passages':'Source passages'}</h2><Passages passages={doc.data.excerpts}/></section>}
    <form onSubmit={generate} className={card}><h2 className="mb-3 font-serif text-2xl">Practice from this source</h2><fieldset disabled={busy} className="grid gap-3 sm:grid-cols-2">
      <label className="sm:col-span-2">Learning focus<input key={query} defaultValue={query} required minLength={2} maxLength={450} name="focus" className={field}/></label>
      <label>Format<select name="kind" className={field}><option value="quiz">Quiz</option><option value="exam">Exam</option><option value="flashcards">Flashcards</option></select></label>
      <label>Items<input type="number" name="count" min={5} max={120} required defaultValue={5} className={field}/></label>
      <label>Target difficulty<select name="difficulty" className={field}><option value="normal">Normal</option><option value="hard">Hard</option><option value="expert">Expert</option></select></label>
      <button className={button+' self-end'}>Generate study set</button></fieldset>{busy && <Skeletons label="Generating from retrieved passages…"/>}</form></div>;
}

function Passages({passages}:{passages:Model<'Passage'>[]}) {
  return <ol className="mt-3 divide-y divide-line">{passages.map(p=><li key={p.ordinal} className="py-2"><strong>{p.locator} · Passage {p.ordinal}</strong><p className="mt-1 whitespace-pre-wrap break-words">{p.content}</p></li>)}</ol>;
}

export function SourceCitations({setId}:{setId:string}) {
  const source=usePrivate<Model<'Passage'>[]>(base+'/study-sets/'+setId+'/citations');
  if(source.error)return <ErrorMessage error={source.error}/>;
  if(!source.data)return <Skeletons label="Checking source passages…"/>;
  return source.data.length?<details className={card}><summary className="cursor-pointer font-semibold">Source passages ({source.data.length})</summary><Passages passages={source.data}/></details>:null;
}
