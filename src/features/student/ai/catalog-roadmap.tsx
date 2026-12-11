import { CoursePreview, type Publication } from './course-preview';
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { Skeletons } from './study-components';
import { button, ErrorMessage, pageTitle } from '@/components/live-ui';

import { catalog, type CourseBrief } from './discover-catalog';

export function CatalogRoadmap() {
  const { slug = 'ai-engineering', editionSlug } = useParams();
  const path = catalog.find(item => item.slug === slug);
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { request } = useSession();
  const library = usePrivate<{ id: string; title: string }[]>('/ai-learning/courses');
  const published = usePrivate<Model<'PublishedCourse'>[]>('/published-courses');
  const [preview,setPreview]=useState<Publication>();
  const [pending, setPending] = useState('');
  const [error, setError] = useState<unknown>();
  const directEdition=published.data?.find(course=>course.slug===editionSlug);
  if (editionSlug && !published.data) return published.error?<ErrorMessage error={published.error}/>:<Skeletons label="Loading published course…"/>;
  if ((!path || editionSlug) && !directEdition) return <div><h1 className={pageTitle}>Roadmap unavailable</h1><Link to="/learn" className="underline">Return to Discover</Link></div>;
  const { title, courses, description } = directEdition?{...directEdition,courses:[directEdition]}:path!;
  const selectedCourse = directEdition ?? courses[Number(params.get('course')) - 1];
  async function build(card: CourseBrief) {
    const edition = published.data?.find(course => course.title === card.title);
    if(edition){setPreview(edition);return;}
    const existing=library.data?.find(course=>course.title===card.title);
    if (existing) {
      navigate('/learn/courses/' + existing.id);
      return;
    }
    setPending(card.title);
    setError(undefined);
    try {
      const job = await request<{ id: string }>('/ai-learning/courses', 'POST', { topic: title, card });
      navigate('/learn/build/' + job.id);
    } catch (error) {
      setError(error);
    } finally {
      setPending('');
    }
  }
  return <div className="space-y-6">
    <Link to="/learn" className="inline-flex min-h-9 items-center gap-2 text-sm font-semibold text-teal-800"><ArrowLeft size={16} aria-hidden="true" /> Discover</Link>
    <header>
      <h1 className={pageTitle}>{selectedCourse?.title ?? title}</h1>
      <p className="max-w-2xl text-stone-700">{selectedCourse?.description ?? description}</p>
      {selectedCourse && <p className="mt-3 text-sm font-semibold text-stone-600">10 modules · 30 quizzes · 10 module exams · Course final</p>}
      {selectedCourse && !editionSlug && <Link to="." className="mt-2 inline-block text-sm font-semibold text-teal-800 underline">View full roadmap</Link>}
    </header>
    <ErrorMessage error={error ?? published.error ?? library.error} />
    <ol className="grid gap-4 sm:grid-cols-2">{(selectedCourse ? [selectedCourse] : courses).map((card) => <li key={card.title} className="flex flex-col items-start gap-3 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6">
      {!editionSlug && <p className="text-sm font-semibold text-teal-800">Course {courses.indexOf(card) + 1}</p>}
      {!selectedCourse && <><h2 className="font-serif text-2xl font-semibold">{card.title}</h2>
      <p className="mb-2 leading-relaxed text-stone-700">{card.description}</p></>}
      <button className={button + ' mt-auto'} disabled={Boolean(pending) || library.isPending || !published.data} onClick={() => void build(card)}>
        {pending === card.title ? 'Starting course…' : published.data?.some(c=>c.title===card.title) ? 'View course' : library.data?.some(c=>c.title===card.title) ? 'Open saved course' : 'Generate custom course'}<span className="sr-only"> {card.title}</span>
      </button>
    </li>)}</ol>
    {preview && <CoursePreview course={preview} close={()=>setPreview(undefined)}/>}
  </div>;
}
