import type { Answer, AnswerMode } from '@/components/objective-answer';
import { QuestionPlayer } from '@/components/question-player';
import { useState } from 'react';
import { button } from '@/components/live-ui';

export type QuizQuestion = { prompt: string; options: string[]; mode?: AnswerMode; level?: string };
export type Result = { score: number; passed?: boolean; module_complete?: boolean };
export const panel = 'rounded-2xl border border-stone-200 bg-white p-5 sm:p-7';

export function Skeletons({ label, cards = 1 }: { label: string; cards?: number }) {
  return <div role="status" className="space-y-4">
    <p className="text-sm font-medium text-stone-700">{label}</p>
    <div className={cards > 1 ? 'grid gap-4 sm:grid-cols-2' : ''} aria-hidden="true">
      {Array.from({ length: cards }, (_, i) => <div className={panel + ' motion-safe:animate-pulse'} key={i}>
        <div className="mb-5 h-8 w-12 rounded-lg bg-stone-200" />
        <div className="mb-3 h-5 w-2/3 rounded bg-stone-200" />
        <div className="mb-2 h-3 w-full rounded bg-stone-100" />
        <div className="h-3 w-4/5 rounded bg-stone-100" />
      </div>)}
    </div>
  </div>;
}

export function Assessment({ questions, submit, drafted, saveAnswer }: { questions: QuizQuestion[]; submit: (answers: Answer[]) => Promise<Result>; drafted?: Record<number,Answer>; saveAnswer?:(question:number,choice:Answer|null)=>Promise<void> }) {
  const [result, setResult] = useState<Result>();
  if (result) return <div className="mt-4 rounded-xl bg-teal-50 p-4">
    <p role="status" className="font-semibold">{result.score}%{result.passed === undefined ? '' : result.passed ? ' · Passed' : ' · Try again'}</p>
    {result.module_complete && <p>Module complete.</p>}
    <button className={button + ' mt-3'} onClick={() => setResult(undefined)}>Retake</button>
  </div>;
  return <QuestionPlayer questions={questions} drafted={drafted} saveAnswer={saveAnswer}
    onSubmit={async answers=>setResult(await submit(answers))}/>;
}
