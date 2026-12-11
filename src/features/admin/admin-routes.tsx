import { AnswerKeyFields, answerKey } from './answer-key-fields';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { usePrivate, useSession } from '@/auth/session';
import type { Model } from '@/api/client';
import { ActionForm, card, ErrorMessage, field, Input, pageTitle, PasswordInput } from '@/components/live-ui';

import { CourseAssignments } from './assignments';
type Student = { id: string; name: string; email: string };
type Material = { id: string; name: string; published: 0 | 1 };
type Passage = { position: number; text: string };
type Progress = { name: string; email: string; completed_modules: number; submitted_attempts: number };

function useAdminAction() {
  const { request, session } = useSession();
  const cache = useQueryClient();
  return async (path: string, method: string, data?: object) => {
    await request(path, method, data);
    await cache.invalidateQueries({ queryKey: ['private', session?.user_id] });
  };
}

export function AdminHome() {
  const courses = usePrivate<Model<'Course'>[]>('/admin/courses');
  const students = usePrivate<Student[]>('/admin/users');
  const act = useAdminAction();
  const today = new Date();
  const localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  return <>
    <h1 className={pageTitle}>Administration</h1>
    <p className="mb-6 text-slate-600">Manage courses and learner access.</p>
    <ErrorMessage error={courses.error ?? students.error} />
    <section className={card + ' mb-5'}>
      <h2 className="mb-4 text-xl font-semibold">Courses</h2>
      {courses.isPending && <p role="status">Loading courses…</p>}
      {courses.data?.length === 0 && <p>No courses yet.</p>}
      <ul className="divide-y divide-slate-200">{courses.data?.map((course) => <li className="py-3" key={course.id}>
        <Link className="font-semibold text-teal-800 underline" to={`courses/${course.id}`}>{course.title}</Link>
        <p className="text-sm text-slate-600">{course.description}</p>
      </li>)}</ul>
    </section>
    <div className="grid gap-5 md:grid-cols-2">
      <section className={card}><h2 className="mb-4 text-xl font-semibold">Create course</h2>
        <ActionForm label="Create course" action={(form) => act('/admin/courses', 'POST', Object.fromEntries(form))}>
          <Input name="title" label="Course title" /><Input name="description" label="Description" />
        </ActionForm>
      </section>
      <section className={card}><h2 className="mb-4 text-xl font-semibold">Create learner account</h2>
        <ActionForm label="Create learner" action={(form) => act('/admin/users', 'POST', Object.fromEntries(form))}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input name="first_name" label="First name" autoComplete="given-name" maxLength={100} />
            <Input name="middle_name" label="Middle name (optional)" autoComplete="additional-name" maxLength={100} required={false} />
            <Input name="last_name" label="Last name" autoComplete="family-name" maxLength={100} />
            <Input name="birthdate" label="Date of birth" type="date" autoComplete="bday" max={localDate} />
          </div>
          <Input name="email" label="Email" type="email" autoComplete="email" />
          <PasswordInput name="password" label="Initial password" minLength={8} autoComplete="new-password" />
        </ActionForm>
      </section>
    </div>
  </>;
}

function DistractorFields() {
  return <>
    <Input name="distractor1" label="Incorrect choice 1" />
    <Input name="distractor2" label="Incorrect choice 2" />
    <Input name="distractor3" label="Incorrect choice 3" />
  </>;
}

export function AdminCourse() {
  const { courseId } = useParams();
  const prefix = `/admin/courses/${courseId}`;
  const courses = usePrivate<Model<'Course'>[]>('/admin/courses');
  const students = usePrivate<Student[]>('/admin/users');
  const legacyQuizzes = usePrivate<{ id: string; title: string }[]>(prefix + '/legacy-quizzes');
  const materials = usePrivate<Material[]>(prefix + '/materials');
  const report = usePrivate<Progress[]>(prefix + '/report');
  const [selected, select] = useState('');
  const passages = usePrivate<Passage[]>(`/admin/materials/${selected}/passages`, Boolean(selected));
  const act = useAdminAction();
  const course = courses.data?.find((entry) => entry.id === courseId);
  const selectedMaterial = materials.data?.find((item) => item.id === selected);
  return <>
    <Link className="text-sm font-semibold text-teal-800" to="/admin">Administration</Link>
    <h1 className={pageTitle + ' mt-3'}>{course?.title ?? 'Course workspace'}</h1>
    <ErrorMessage error={courses.error ?? students.error ?? materials.error ?? report.error} />
    {courses.isPending && <p role="status">Loading course…</p>}
    {courses.data && !course && <p>Course unavailable.</p>}
    {course && <div className="mt-6 grid gap-5 md:grid-cols-2">
      <section className={card}>
        <h2 className="mb-4 text-xl font-semibold">Source library</h2>
        <ActionForm label="Extract source text" action={(data) => act(prefix + '/materials', 'POST', data)}>
          <label>PDF or Word file<input className={field} type="file" name="file" accept=".pdf,.docx" required /></label>
        </ActionForm>
        <ul className="mt-4 divide-y divide-slate-200">
          {materials.data?.map((material) => <li className="py-3" key={material.id}>
            <button className="break-all text-left font-semibold text-teal-800 underline" onClick={() => select(material.id)}>{material.name}</button>
            <p className="text-sm text-slate-600">{material.published ? 'Published' : 'Ready for review'}</p>
          </li>)}
        </ul>
      </section>
      <section className={card}>
        <h2 className="mb-4 text-xl font-semibold">Enroll a learner</h2>
        {students.data?.length ? <ActionForm label="Enroll learner" action={(form) => act('/admin/enrollments', 'PUT', { course_id: courseId, user_id: form.get('user_id') })}>
          <label>Learner<select className={field} name="user_id">{students.data.map((person) => <option key={person.id} value={person.id}>{person.name} · {person.email}</option>)}</select></label>
        </ActionForm> : <p>Create an account before enrolling a learner.</p>}
      </section>
      {selectedMaterial && <section className={card + ' md:col-span-2'} key={selected}>
        <h2 className="mb-4 break-all text-xl font-semibold">{selectedMaterial.name}</h2>
        <ErrorMessage error={passages.error} />
        {passages.isPending && <p role="status">Loading extracted passages…</p>}
        <ol className="mb-5 max-h-64 space-y-3 overflow-auto" aria-label="Extracted passages" tabIndex={0}>
          {passages.data?.map((passage) => <li key={passage.position} className="rounded-xl bg-slate-50 p-3">
            <p className="mb-1 font-semibold">Passage {passage.position}</p>
            <p className="whitespace-pre-wrap text-sm">{passage.text}</p>
          </li>)}
        </ol>
        <ActionForm label={selectedMaterial.published ? 'Withdraw source' : 'Publish source'} action={() =>
          act(`/admin/materials/${selected}/publication?published=${!selectedMaterial.published}`, 'PUT')} />
        {Boolean(selectedMaterial.published && passages.data?.length) && <div className="mt-6 border-t border-slate-200 pt-5">
          <h3 className="mb-4 font-semibold">Add a module with a quiz</h3>
          <ActionForm label="Add module" action={(form) => act(prefix + '/modules', 'POST', {
            ...Object.fromEntries(form), material_id: selected, passage_position: Number(form.get('passage_position')),
            key:answerKey(form),
            duration_minutes: Number(form.get('duration_minutes')), attempt_limit: Number(form.get('attempt_limit')),
          })}>
            <Input name="title" label="Module title" />
            <label>Reference passage<select className={field} name="passage_position">{passages.data?.map(({ position }) => <option value={position} key={position}>Passage {position}</option>)}</select></label>
            <Input name="question" label="Quiz question" />
            <AnswerKeyFields/>
            <label>Quiz duration (minutes)<input className={field} name="duration_minutes" type="number" min={1} max={180} defaultValue={15} required /></label>
            <label>Allowed attempts<input className={field} name="attempt_limit" type="number" min={1} max={20} defaultValue={3} required /></label>
          </ActionForm>
        </div>}
      </section>}
      <section className={card}>
        <h2 className="mb-4 text-xl font-semibold">Course announcement</h2>
        <ActionForm label="Publish to enrolled learners" action={(form) => act(prefix + '/announcements', 'POST', Object.fromEntries(form))}>
          <Input name="message" label="Announcement" />
        </ActionForm>
      </section>
      <section className={card}>
        <h2 className="mb-4 text-xl font-semibold">Learner progress</h2>
        {report.data?.length === 0 && <p>No learners enrolled.</p>}
        <ul className="divide-y divide-slate-200">{report.data?.map((row) => <li key={row.email} className="py-3">
          <strong>{row.name}</strong><p className="text-sm text-slate-600">{row.completed_modules} modules completed · {row.submitted_attempts} quizzes submitted</p>
        </li>)}</ul>
      </section>
      {!!legacyQuizzes.data?.length && <section className={card + ' md:col-span-2'}>
        <h2 className="mb-4 text-xl font-semibold">Quizzes awaiting multiple-choice options</h2>
        {legacyQuizzes.data.map((quiz) => <details key={quiz.id} className="mb-4 rounded-lg border border-stone-200 p-3">
          <summary className="cursor-pointer font-semibold">{quiz.title}</summary>
          <ActionForm label="Save quiz choices" action={(form) => act(`/admin/modules/${quiz.id}/choices`, 'PUT', {
            distractors: [form.get('distractor1'), form.get('distractor2'), form.get('distractor3')],
          })}><DistractorFields /></ActionForm>
        </details>)}
      </section>}
      {courseId && <CourseAssignments courseId={courseId} />}
    </div>}
  </>;
}
