// LMS_AI shared types (planning baseline). Aligned with docs/API.md.
// Fixture mode: simulated. Live schema is generated from the backend OpenAPI artifact.

export type Role = 'student' | 'admin';

export type GenerationState =
  | 'queued'
  | 'running'
  | 'ready'
  | 'needs_source'
  | 'needs_review'
  | 'failed';

export type MaterialStatus = 'uploading' | 'indexing' | 'published' | 'unpublished';

export interface ErrorBody {
  code: string;
  message: string;
  request_id: string;
}

export interface Session {
  user_id: string;
  role: Role;
  csrf_token: string;
  expires_at: string;
  csrf_required: boolean;
}

export interface User {
  id: string;
  role: Role;
  display_name: string;
  section_id: string | null;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  teacher_id: string;
  prerequisites: string[];
  completion_criteria: string[];
  published: boolean;
}

export interface LearningPath {
  id: string;
  course_id: string;
  goal: string;
  starting_level: string;
  revision_id: string | null;
  status: 'generating' | 'ready' | 'needs_source' | 'needs_review' | 'failed';
  current_job_id: string | null;
  active_revision_id: string | null;
  created_at: string;
}

export interface GenerationJob {
  id: string;
  path_id: string;
  kind: 'generation' | 'indexing' | 'review';
  state: GenerationState;
  updated_at: string;
  reason_code: string | null;
  next_action: string | null;
  revision_id: string | null;
}

export interface Module {
  id: string;
  path_id: string;
  title: string;
  order: number;
  difficulty: string;
  state: 'locked' | 'unlocked' | 'completed';
  completion_rules: string[];
  unlock_conditions: string | null;
  source_ids: string[];
}

export interface Lesson {
  module_id: string;
  title: string;
  explanation: string;
  worked_examples: string[];
  required_activities: string[];
  practice: string[];
  citations: Citation[];
  videos: Video[];
}

export interface Citation {
  source_id: string;
  source_version: string;
  passage_id: string;
  locator: string; // e.g. "pdf:page 3", "docx:section H2", "transcript:00:12:34"
  excerpt: string;
}

export interface Video {
  id: string;
  title: string;
  source_kind: 'youtube' | 'private';
  required: boolean;
  timestamps: { label: string; time_seconds: number }[];
  captions_url: string | null;
}

export interface Activity {
  id: string;
  module_id: string;
  title: string;
  required: boolean;
  status: 'pending' | 'complete';
}

export interface Upload {
  id: string;
  course_id: string;
  file_name: string;
  byte_size: number;
  readiness: 'pending' | 'ready';
  uploaded_at: string;
}

export interface Assignment {
  id: string;
  module_id: string;
  title: string;
  due_date: string;
  rubric: string[];
  revision_rules: string;
  format: 'text' | 'file' | 'mixed';
  status: 'pending' | 'submitted';
  receipt_id: string | null;
  accepted_at: string | null;
}

export interface UploadedFile {
  id: string;
  assignment_id: string;
  file_name: string;
  byte_size: number;
  readiness: 'ready';
  accepted_at: string;
}

export interface AssessmentAssignment {
  id: string;
  assessment_version_id: string;
  section_id: string;
  starts_at: string;
  ends_at: string;
  duration_minutes: number;
  accommodations: string[];
  retake_limit: number;
  attempts_used: number;
  pass_threshold: number;
  release_policy: 'none' | 'after_final' | 'after_release';
  allowed_references: string[];
  proctoring: boolean;
  status: 'open' | 'closed' | 'withheld';
  revision: number;
}

export interface Question {
  id: string;
  title: string;
  kind: 'objective' | 'subjective';
  source_passage_id: string | null;
}

export interface Attempt {
  id: string;
  assignment_id: string;
  revision: number;
  started_at: string;
  deadline: string;
  state: 'active' | 'submitted' | 'expired';
  response_set_revision: number;
  receipt_id: string | null;
  finalized_at: string | null;
  finalization_reason: 'student_submit' | 'deadline_elapsed' | null;
  score: number | null;
  feedback: FeedbackRelease | null;
}

export interface FeedbackRelease {
  status: 'released' | 'unreleased';
  score: number | null;
  explanations: string[];
  reviewed_at: string | null;
}

export interface Recommendation {
  course_id: string;
  title: string;
  reason: string;
}

export interface Notification {
  id: string;
  kind: 'deadline' | 'announcement' | 'review' | 'result' | 'receipt';
  message: string;
  created_at: string;
}

export interface Dashboard {
  next_unlocked_activity: Activity | null;
  deadlines: Notification[];
  receipts: UploadedFile[];
  results: Attempt[];
  announcements: Notification[];
  review: Notification[];
}

export interface Announcement {
  id: string;
  audience: 'course' | 'section' | 'all';
  course_id: string | null;
  section_id: string | null;
  message: string;
  published_at: string | null;
}

export interface ReportRow {
  id: string;
  course_id: string;
  section_id: string | null;
  status: 'completed' | 'stalled' | 'missing_work';
  details: string;
  created_at: string;
}

export interface SourceMaterial {
  id: string;
  course_id: string;
  file_name: string;
  status: MaterialStatus;
  indexing_job_id: string | null;
  indexing_state: GenerationState | null;
  published_at: string | null;
}
