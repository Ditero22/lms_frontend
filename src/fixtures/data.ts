// Fixture data for the planned contract (simulated). Fixture mode is a
// development-only choice until the backend release supplies an OpenAPI artifact.
// After the release pins a schema, delete these fixtures and generate real types.
import type {
  Announcement,
  AssessmentAssignment,
  Attempt,
  Course,
  GenerationJob,
  LearningPath,
  Lesson,
  Module,
  Notification,
  ReportRow,
  SourceMaterial,
  User,
  Video,
  UploadedFile,
  Assignment,
  Activity,
  Recommendation,
} from '@/api/types';

const NOW = '2026-12-06T08:00:00Z';

export interface FixtureStore {
  users: User[];
  courses: Course[];
  paths: LearningPath[];
  jobs: GenerationJob[];
  modules: Map<string, Module>;
  lessons: Map<string, Lesson>;
  activities: Map<string, Activity>;
  assignments: Map<string, AssessmentAssignment>;
  attempts: Map<string, Attempt>;
  assignmentSubmissions: Map<string, Assignment>;
  uploadedFiles: Map<string, UploadedFile>;
  materials: SourceMaterial[];
  videos: Video[];
  notifications: Notification[];
  announcements: Announcement[];
  reports: ReportRow[];
  recommendations: Map<string, Recommendation[]>;
  answers: Map<string, { attemptId: string; itemId: string; value: string; revision: number }>;
}

export function createFixtureStore(): FixtureStore {
  const student: User = {
    id: 'user_student_ada',
    role: 'student',
    display_name: 'Ada Lovelace',
    section_id: 'section_math',
  };
  const teacher: User = {
    id: 'user_teacher_kim',
    role: 'admin',
    display_name: 'Kim Alvarez',
    section_id: null,
  };

  const course: Course = {
    id: 'course_algebra101',
    title: 'Algebra 101',
    description: 'Foundations of algebra: linear equations, systems, and graphing.',
    teacher_id: 'user_teacher_kim',
    prerequisites: [],
    completion_criteria: ['Complete required activities and pass the module quiz'],
    published: true,
  };

  const recommendedCourse: Course = {
    id: 'course_geometry102',
    title: 'Geometry 102',
    description: 'Triangles, circles, and coordinate geometry.',
    teacher_id: 'user_teacher_kim',
    prerequisites: ['course_algebra101'],
    completion_criteria: ['Complete required activities and pass the module quiz'],
    published: true,
  };

  const path: LearningPath = {
    id: 'path_ada_algebra',
    course_id: course.id,
    goal: 'Master linear equations',
    starting_level: 'beginner',
    revision_id: 'rev_ada_algebra',
    status: 'ready',
    current_job_id: 'job_ada_algebra',
    active_revision_id: 'rev_ada_algebra',
    created_at: '2026-11-20T09:00:00Z',
  };

  const job: GenerationJob = {
    id: 'job_ada_algebra',
    path_id: path.id,
    kind: 'generation',
    state: 'ready',
    updated_at: NOW,
    reason_code: null,
    next_action: 'open_path',
    revision_id: 'rev_ada_algebra',
  };

  const module1: Module = {
    id: 'module_algebra_1',
    path_id: path.id,
    title: 'Linear equations',
    order: 1,
    difficulty: 'beginner',
    state: 'completed',
    completion_rules: ['Complete required activities', 'Pass the module quiz (80%)'],
    unlock_conditions: null,
    source_ids: ['source_algebra_01'],
  };
  const module2: Module = {
    id: 'module_algebra_2',
    path_id: path.id,
    title: 'Systems of equations',
    order: 2,
    difficulty: 'intermediate',
    state: 'unlocked',
    completion_rules: ['Complete required activities', 'Pass the module quiz (80%)'],
    unlock_conditions: 'Complete module 1 and pass its quiz',
    source_ids: ['source_algebra_02'],
  };
  const module3: Module = {
    id: 'module_algebra_3',
    path_id: path.id,
    title: 'Graphing linear equations',
    order: 3,
    difficulty: 'advanced',
    state: 'locked',
    completion_rules: ['Complete required activities', 'Pass the module quiz (80%)'],
    unlock_conditions: 'Complete module 2 and pass its quiz',
    source_ids: ['source_algebra_03'],
  };

  const lesson1: Lesson = {
    module_id: module1.id,
    title: 'Linear equations — explanation',
    explanation:
      'A linear equation is an expression where each term is a quantity multiplied by a variable raised to the power of 1. The goal is to isolate the variable, x, on one side of the equation.\n\nTo solve a linear equation, gather all terms containing x on one side, and everything else on the other, then divide both sides by the coefficient of x.',
    worked_examples: [
      'Solve 2x + 3 = 11. Subtract 3 from both sides: 2x = 8. Divide by 2: x = 4.',
      'Solve 5y - 7 = 18. Add 7 to both sides: 5y = 25. Divide by 5: y = 5.',
    ],
    required_activities: ['activity_algebra_1a', 'activity_algebra_1b'],
    practice: ['Solve 3x - 9 = 15', 'Solve 6z + 2 = 20'],
    citations: [
      {
        source_id: 'source_algebra_01',
        source_version: 'v1.2',
        passage_id: 'passage_1',
        locator: 'pdf:page 3',
        excerpt: 'Linear equations: isolating the variable',
      },
    ],
    videos: [
      {
        id: 'video_algebra_01',
        title: 'Solving linear equations',
        source_kind: 'youtube',
        required: true,
        timestamps: [{ label: 'Introduction', time_seconds: 0 }, { label: 'Example 1', time_seconds: 45 }],
        captions_url: 'https://example.com/captions/algebra_01.vtt',
      },
    ],
  };

  const lesson2: Lesson = {
    module_id: module2.id,
    title: 'Systems of equations — explanation',
    explanation:
      'A system of equations contains two or more equations sharing the same variables. We solve it by substituting, graphing, or elimination. The goal is to find the pair of values that satisfies both equations at the same time.\n\nElimination is often the quickest method: align like terms and add or subtract the equations to remove one variable.',
    worked_examples: [
      'Solve x + y = 7 and x - y = 1. Adding gives 2x = 8, so x = 4, then y = 3.',
      'Solve 2x + 3y = 12 and x - y = 0. Substituting x = y leaves 5y = 12.',
    ],
    required_activities: ['activity_algebra_2a', 'activity_algebra_2b'],
    practice: ['Solve x + 2y = 9 and x - y = 1', 'Solve 3x - 2y = 11 and x + y = 7'],
    citations: [
      {
        source_id: 'source_algebra_02',
        source_version: 'v1.1',
        passage_id: 'passage_2',
        locator: 'docx:section H2',
        excerpt: 'Elimination method',
      },
    ],
    videos: [
      {
        id: 'video_algebra_02',
        title: 'Systems of equations',
        source_kind: 'youtube',
        required: true,
        timestamps: [{ label: 'Setup', time_seconds: 0 }, { label: 'Elimination', time_seconds: 72 }],
        captions_url: 'https://example.com/captions/algebra_02.vtt',
      },
    ],
  };

  const lesson3: Lesson = {
    module_id: module3.id,
    title: 'Graphing linear equations — explanation',
    explanation:
      'A linear equation can be graphed as a straight line on the coordinate plane. The slope tells us how steep the line rises or falls, while the y-intercept tells us where the line crosses the vertical axis.\n\nTo graph a line, find the y-intercept and the slope, then mark those points and draw the line through them.',
    worked_examples: [
      'Graph y = 2x + 1. y-intercept is 1; slope is 2. Points: (0,1), (1,3), (2,5).',
      'Graph y = -x + 4. y-intercept is 4; slope is -1. Points: (0,4), (1,3), (2,2).',
    ],
    required_activities: ['activity_algebra_3a'],
    practice: ['Graph y = 3x - 2', 'Graph y = -2x + 5'],
    citations: [
      {
        source_id: 'source_algebra_03',
        source_version: 'v1.0',
        passage_id: 'passage_3',
        locator: 'pdf:page 7',
        excerpt: 'Graphing linear equations',
      },
    ],
    videos: [
      {
        id: 'video_algebra_03',
        title: 'Graphing linear equations',
        source_kind: 'youtube',
        required: true,
        timestamps: [{ label: 'Slope', time_seconds: 0 }, { label: 'Graph', time_seconds: 55 }],
        captions_url: null,
      },
    ],
  };

  const activity1a: Activity = {
    id: 'activity_algebra_1a',
    module_id: module1.id,
    title: 'Practice solving linear equations',
    required: true,
    status: 'complete',
  };
  const activity1b: Activity = {
    id: 'activity_algebra_1b',
    module_id: module1.id,
    title: 'Watch the linear equations video',
    required: true,
    status: 'complete',
  };
  const activity2a: Activity = {
    id: 'activity_algebra_2a',
    module_id: module2.id,
    title: 'Practice solving systems of equations',
    required: true,
    status: 'pending',
  };
  const activity2b: Activity = {
    id: 'activity_algebra_2b',
    module_id: module2.id,
    title: 'Watch the systems video',
    required: true,
    status: 'pending',
  };
  const activity3a: Activity = {
    id: 'activity_algebra_3a',
    module_id: module3.id,
    title: 'Practice graphing linear equations',
    required: true,
    status: 'pending',
  };

  const assessmentAssignment: AssessmentAssignment = {
    id: 'aas_algebra_2',
    assessment_version_id: 'assess_algebra_2',
    section_id: 'section_math',
    starts_at: '2026-11-25T10:00:00Z',
    ends_at: '2026-12-10T14:00:00Z',
    duration_minutes: 30,
    accommodations: ['extended_time'],
    retake_limit: 2,
    attempts_used: 1,
    pass_threshold: 0.8,
    release_policy: 'after_final',
    allowed_references: ['source_algebra_02'],
    proctoring: false,
    status: 'open',
    revision: 2,
  };

  const attemptSubmitted: Attempt = {
    id: 'attempt_algebra_2',
    assignment_id: assessmentAssignment.id,
    revision: 1,
    started_at: '2026-11-30T11:05:00Z',
    deadline: '2026-11-30T11:35:00Z',
    state: 'submitted',
    response_set_revision: 3,
    receipt_id: 'receipt_algebra_2',
    finalized_at: '2026-11-30T11:34:12Z',
    finalization_reason: 'student_submit',
    score: 0.72,
    feedback: {
      status: 'released',
      score: 0.72,
      explanations: [
        'You passed the first question but missed the elimination step on the second.',
      ],
      reviewed_at: '2026-11-30T11:40:00Z',
    },
  };

  const assignment1: Assignment = {
    id: 'assignment_algebra_1',
    module_id: module1.id,
    title: 'Linear equation worksheet',
    due_date: '2026-11-28T17:00:00Z',
    rubric: ['correct solution', 'clear work shown', 'formatting'],
    revision_rules: 'One revision allowed before deadline',
    format: 'text',
    status: 'submitted',
    receipt_id: 'receipt_assignment_1',
    accepted_at: '2026-11-28T15:00:00Z',
  };

  const assignment2: Assignment = {
    id: 'assignment_algebra_2',
    module_id: module2.id,
    title: 'Systems equations worksheet',
    due_date: '2026-12-15T17:00:00Z',
    rubric: ['correct solution', 'clear work shown'],
    revision_rules: 'Two revisions allowed',
    format: 'text',
    status: 'pending',
    receipt_id: null,
    accepted_at: null,
  };

  const uploadedFile: UploadedFile = {
    id: 'upload_algebra_1',
    assignment_id: assignment1.id,
    file_name: 'worksheet_1.txt',
    byte_size: 4210,
    readiness: 'ready',
    accepted_at: '2026-11-28T15:00:00Z',
  };

  const materials: SourceMaterial[] = [
    {
      id: 'source_algebra_01',
      course_id: course.id,
      file_name: 'algebra_notes_v1.2.pdf',
      status: 'published',
      indexing_job_id: 'job_index_01',
      indexing_state: 'ready',
      published_at: '2026-11-15T12:00:00Z',
    },
    {
      id: 'source_algebra_02',
      course_id: course.id,
      file_name: 'systems_notes_v1.1.docx',
      status: 'published',
      indexing_job_id: 'job_index_02',
      indexing_state: 'ready',
      published_at: '2026-11-18T12:00:00Z',
    },
    {
      id: 'source_algebra_03',
      course_id: course.id,
      file_name: 'graphing_notes_v1.0.pdf',
      status: 'unpublished',
      indexing_job_id: 'job_index_03',
      indexing_state: 'needs_source',
      published_at: null,
    },
  ];

  const videos: Video[] = [
    ...lesson1.videos,
    ...lesson2.videos,
    ...lesson3.videos,
  ];

  const notifications: Notification[] = [
    {
      id: 'notif_deadline_1',
      kind: 'deadline',
      message: 'Systems equations worksheet due 2026-12-15',
      created_at: '2026-11-30T09:00:00Z',
    },
    {
      id: 'notif_deadline_2',
      kind: 'deadline',
      message: 'Algebra quiz ends 2026-12-10',
      created_at: '2026-11-30T09:05:00Z',
    },
    {
      id: 'notif_review_1',
      kind: 'review',
      message: 'Review assigned: system elimination explanation',
      created_at: '2026-12-01T09:00:00Z',
    },
    {
      id: 'notif_result_1',
      kind: 'result',
      message: 'Systems quiz score released: 72%',
      created_at: '2026-11-30T11:40:00Z',
    },
  ];

  const announcements: Announcement[] = [
    {
      id: 'announce_algebra_1',
      audience: 'course',
      course_id: course.id,
      section_id: 'section_math',
      message: 'Module 2 systems quiz opens Monday. Complete required activities first.',
      published_at: '2026-11-28T12:00:00Z',
    },
  ];

  const reports: ReportRow[] = [
    {
      id: 'report_ada_algebra',
      course_id: course.id,
      section_id: 'section_math',
      status: 'missing_work',
      details: '2 required activities pending',
      created_at: '2026-12-01T08:00:00Z',
    },
    {
      id: 'report_ada_linear',
      course_id: course.id,
      section_id: 'section_math',
      status: 'completed',
      details: 'Module 1 complete, quiz passed',
      created_at: '2026-11-30T10:00:00Z',
    },
  ];

  const recommendations: Recommendation[] = [
    {
      course_id: recommendedCourse.id,
      title: 'Geometry 102',
      reason: 'Your algebra mastery fits the prerequisites; geometry builds on linear equations.',
    },
  ];

  const answers = new Map<string, { attemptId: string; itemId: string; value: string; revision: number }>();
  // 2 seeded answers for the submitted attempt.
  answers.set('attempt_algebra_2:item_1', {
    attemptId: 'attempt_algebra_2',
    itemId: 'item_1',
    value: 'Use x = 4, y = 3',
    revision: 2,
  });
  answers.set('attempt_algebra_2:item_2', {
    attemptId: 'attempt_algebra_2',
    itemId: 'item_2',
    value: 'x = y = 12/5',
    revision: 3,
  });

  return {
    users: [student, teacher],
    courses: [course, recommendedCourse],
    paths: [path],
    jobs: [job],
    modules: new Map([
      [module1.id, module1],
      [module2.id, module2],
      [module3.id, module3],
    ]),
    lessons: new Map([
      [module1.id, lesson1],
      [module2.id, lesson2],
      [module3.id, lesson3],
    ]),
    activities: new Map([
      [activity1a.id, activity1a],
      [activity1b.id, activity1b],
      [activity2a.id, activity2a],
      [activity2b.id, activity2b],
      [activity3a.id, activity3a],
    ]),
    assignments: new Map([[assessmentAssignment.id, assessmentAssignment]]),
    attempts: new Map([[attemptSubmitted.id, attemptSubmitted]]),
    assignmentSubmissions: new Map([
      [assignment1.id, assignment1],
      [assignment2.id, assignment2],
    ]),
    uploadedFiles: new Map([[uploadedFile.id, uploadedFile]]),
    materials,
    videos,
    notifications,
    announcements,
    reports,
    recommendations: new Map([[path.id, recommendations]]),
    answers,
  };
}

export const FIXTURE_IDS = {
  students: ['user_student_ada'],
  admins: ['user_teacher_kim'],
  paths: ['path_ada_algebra'],
  materials: ['source_algebra_01', 'source_algebra_02', 'source_algebra_03'],
  modules: ['module_algebra_1', 'module_algebra_2', 'module_algebra_3'],
};

// Deterministic-ish request id for errors; stable per attempt on replay.
export function requestId(prefix: string): string {
  return `req_${prefix}_${Date.now().toString(36)}`;
}
