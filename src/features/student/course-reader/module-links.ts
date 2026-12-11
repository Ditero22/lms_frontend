import type { Model } from '@/api/client';

export function moduleLinks(module: Model<'ModuleOutline'>) {
  const topics = module.topics.map((topic, index) => ({
    ...topic, number: module.number + '.' + index, query: '?page=' + (index + 1),
  }));
  const assessments = ['Quiz 1', 'Quiz 2', 'Quiz 3', 'Module exam'].map((title, index) => ({
    title, lesson_title:null, completed:false, kind: 'assessment', number: '', query: '/assessments/' + (index + 1),
  }));
  return [...topics, ...assessments];
}
