import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import type { Model } from '@/api/client';
import { usePrivate, useSession } from '@/auth/session';
import { button, card, field, ErrorMessage, pageTitle } from '@/components/live-ui';
import { useToast } from '@/components/toasts';
import { Skeletons } from '../student/ai/study-components';

export function Projects() {
  const library=usePrivate<Model<'ProjectSummary'>[]>('/workspace/projects');
  const {request}=useSession();
  const navigate=useNavigate();
  const [busy,setBusy]=useState(false);
  async function generate(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    setBusy(true);
    try {
      const project=await request<Model<'ProjectView'>>('/workspace/projects','POST',{...Object.fromEntries(form),hours:Number(form.get('hours'))});
      navigate('/learn/projects/'+project.id);
    } catch { /* Preserve inputs. */ } finally {setBusy(false);}
  }
  return <div className="max-w-3xl space-y-5"><header><h1 className={pageTitle}>Practical projects</h1><p>Turn a learning objective into a build with testable milestones.</p></header>
    <form onSubmit={generate} className={card}><fieldset disabled={busy} className="grid gap-4 sm:grid-cols-2">
      <label className="sm:col-span-2">What do you want to build?<textarea className={field} required minLength={3} maxLength={1500} name="objective"/></label>
      <label>Languages and stack<input name="stack" required minLength={3} className={field} placeholder="Python, FastAPI and SQLite"/></label>
      <label>Target skill level<select className={field} name="target">{['Beginner','Intermediate','Advanced','Expert'].map(o=><option key={o}>{o}</option>)}</select></label>
      <label>Time budget in hours<input type="number" required min={1} max={200} defaultValue={4} name="hours" className={field}/></label>
      <button className={button+' self-end justify-self-start'}>{busy?'Preparing project…':'Generate project'}</button></fieldset></form>
    {busy && <Skeletons label="Writing milestones and test criteria…"/>}
    <section className={card}><h2 className="mb-2 font-serif text-2xl">Saved projects</h2>{library.error?<ErrorMessage error={library.error}/>:library.isPending?<Skeletons label="Loading projects…"/>:library.data?.length?library.data.map(p=><Link key={p.id} to={'/learn/projects/'+p.id} className="block py-2 text-teal-800 underline">{p.title}</Link>):<p>Your first project will appear here.</p>}</section></div>;
}

export function Project() {
  const {projectId}=useParams();
  const path='/workspace/projects/'+projectId;
  const project=usePrivate<Model<'ProjectView'>>(path);
  const {request}=useSession();
  const toast=useToast();
  const [busy,setBusy]=useState(0);
  async function save(event:FormEvent<HTMLFormElement>,n:number) {
    event.preventDefault();const form=new FormData(event.currentTarget);setBusy(n);
    try {await request(path+'/milestones/'+n,'PUT',{evidence:form.get('evidence')});await project.refetch();toast('success','Milestone evidence recorded.');}
    catch { /* Shared request errors. */ } finally {setBusy(0);}
  }
  if (!project.data) return project.error?<ErrorMessage error={project.error}/>:<Skeletons label="Loading project brief…"/>;
  const p=project.data;
  return <div className="max-w-3xl space-y-4"><Link to="/learn/projects" className="text-teal-800 underline">All projects</Link>
    <h1 className={pageTitle}>{p.title}</h1><p>{p.problem}</p><section className={card}><h2 className="font-serif text-2xl">Build requirements</h2>
      <ul className="my-3 list-disc space-y-1 pl-5">{[...p.requirements,...p.constraints].map((x,i)=><li key={i}>{x}</li>)}</ul><strong>Architecture</strong><p>{p.architecture}</p></section>
    <h2 className="font-serif text-2xl">Milestones · {Object.keys(p.evidence).length} / {p.milestones.length} submitted</h2>
    {p.milestones.map((m,i)=><section key={i} className={card}><h3 className="font-semibold">{i+1}. {m.title}</h3><p className="my-2">{m.deliverable}</p><p><strong>Acceptance criteria. </strong>{m.acceptance}</p><p><strong>Test. </strong>{m.test}</p>
      <form className="mt-4" onSubmit={e=>void save(e,i+1)}><label>Evidence of your work<textarea required minLength={10} maxLength={8000} name="evidence" defaultValue={p.evidence[i+1]??''} className={field}/></label>
      <button disabled={busy!==0} className={button+' mt-2'}>{busy===i+1?'Saving…':'Save milestone evidence'}</button></form></section>)}
    <section className={card}><h2 className="font-serif text-2xl">Evaluation rubric</h2><ul className="my-3 list-disc pl-5">{p.rubric.map((r,i)=><li key={i}>{r}</li>)}</ul><strong>Stretch goal</strong><p>{p.stretch}</p>
      {p.feedback?<div className="mt-4 space-y-2"><h3 className="font-semibold">Project review</h3><p>{p.feedback.strength}</p><ul className="list-disc pl-5">{p.feedback.observations.map((x,i)=><li key={i}>{x}</li>)}</ul><p>{p.feedback.next_step}</p></div>:
      <button className={button+' mt-3'} disabled={busy!==0 || Object.keys(p.evidence).length!==p.milestones.length} onClick={async()=>{setBusy(-1);try{await request(path+'/review','POST');await project.refetch();toast('success','Project review saved.');}catch { /* Shared toast. */ }finally{setBusy(0);}}}>Review submitted project</button>}
    {busy===-1 && <Skeletons label="Reviewing milestone evidence…"/>}</section></div>;
}
