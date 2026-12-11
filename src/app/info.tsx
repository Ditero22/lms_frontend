import { BookOpen, Layers3, PencilRuler } from 'lucide-react';
import { pageTitle } from '@/components/live-ui';

function Terms({standalone}:{standalone:boolean}){
  const Heading=standalone?'h1':'h2';
  return <section id="terms" className="space-y-4 pt-5">
    <Heading className={standalone?pageTitle:'font-serif text-2xl'}>Terms and Conditions</Heading>
    <p className="text-sm text-stone-600">Pilot terms · Draft for review</p>
    <div><h3 className="font-semibold">Accounts and conduct</h3><p>Keep your credentials private. Use AI EduDtro for authorized study and coursework. Respect other learners’ accounts, files and submissions.</p></div>
    <div><h3 className="font-semibold">Documents and links</h3><p>Submit material you have permission to use. The generators send extracted text to the configured AI model to prepare your study set or reading guide. Choose documents that contain only the information needed for study.</p></div>
    <div><h3 className="font-semibold">Using generated material</h3><p>Check generated explanations and answer keys against the original source. Scores record performance on the particular assessment you took. You can revisit the relevant lesson and attempt the assessment again.</p></div>
  </section>;
}

export function InfoPage({page}:{page:'about'|'terms'}){
  return <article className="relative isolate mx-auto max-w-5xl space-y-6 overflow-hidden py-5 leading-relaxed sm:px-6 lg:pr-64">
    {page==='about' && <><aside aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-1 -z-10 w-16 text-teal-700/20 lg:w-48">
        <BookOpen className="absolute top-3 right-1 size-14 lg:top-12 lg:right-4 lg:size-28 -rotate-12 motion-safe:animate-material-float"/><PencilRuler className="absolute top-64 left-1 hidden size-16 lg:block rotate-12 motion-safe:animate-material-float [animation-delay:-3s]"/><Layers3 className="absolute top-110 right-8 hidden size-24 lg:block motion-safe:animate-material-float [animation-delay:-5s]"/></aside>
      <header className="pb-2"><h1 className="font-serif text-5xl tracking-tight">AI EduDtro</h1>
      <p className="mt-2">Created by <strong>Karl Diether Ortega</strong></p></header>
      <section><h2 className="mb-2 font-serif text-2xl">Why I built AI EduDtro</h2>
        <p>I wanted a learner to be able to start with a topic and find a clear path through it. A roadmap shows which courses belong together. Inside each course, lessons, worked examples and practice give you a way to check your understanding before moving on.</p></section>
      <section><h2 className="mb-2 font-serif text-2xl">From a topic to a course</h2>
        <p>Explore a published roadmap, enroll in a course, and return to the same material as often as you need. If the catalog doesn’t cover your subject, you can also build a private course with AI.</p>
        <p className="mt-2">Published courses have ten modules. Private course outlines follow the scope of your topic. Work through the three quizzes and module exam one question at a time. Passing all four assessments unlocks the next module. Each attempt shows its passing score. Retakes are unlimited. Passing the course final earns a certificate.</p></section>
      <section><h2 className="mb-2 font-serif text-2xl">Practice with your own material</h2>
        <p>Turn a PDF or Word document into flashcards, a quiz, or a practice exam. Create a reading guide from an article or an enrolled course using its course ID. Find your saved sets and reading guides in Practice or open a daily challenge for a short practice session.</p></section>
    </>}
    <Terms standalone={page==='terms'}/>
  </article>;
}
