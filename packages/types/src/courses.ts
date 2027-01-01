export type CourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type CourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type CourseDeliveryMode = "SELF_PACED" | "INSTRUCTOR_LED";

export type LessonStatus = "DRAFT" | "PUBLISHED";
export type LessonBlockType =
  "TEXT" | "VIDEO" | "DOCUMENT" | "LINK" | "CODING" | "QUIZ";

export type ResourceProvider = "YOUTUBE" | "VIMEO" | "EXTERNAL" | "UPLOAD";

export type ProgressStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";

export interface CourseInstructorSummary {
  membershipId: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  isPrimary: boolean;
  canEdit: boolean;
}

export interface MemberAvatarPreview {
  id: string;
  displayName: string | null;
  avatarUrl?: string | null;
}

export interface CourseViewerEnrollment {
  id: string;
  status?: string;
  enrolledAt?: string | null;
  dueDate?: string | null;
  startedAt?: string | null;
  lastAccessedAt?: string | null;
  completedAt?: string | null;
  progressPercent: number;
  completedLessons: number;
  totalLessons: number;
}

export interface CourseViewerState {
  role: "ADMIN" | "INSTRUCTOR" | "STUDENT" | (string & {});
  canEdit: boolean;
  enrollment: CourseViewerEnrollment | null;
}

export interface CourseMetadata {
  tags?: string[];
  categories?: string[];
  [key: string]: unknown;
}

export interface CourseListItem {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  thumbnailUrl?: string | null;
  level: CourseLevel | string | null;
  status: CourseStatus | (string & {});
  deliveryMode?: CourseDeliveryMode | string | null;
  isSequentialUnlock: boolean;
  estimatedMinutes: number | null;

  progressPercentage: number | null;

  // metadata
  metadata?: CourseMetadata | null;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  lessonCount: number;
  enrolledCount: number;
  enrolledPreview: MemberAvatarPreview[];
  instructors: CourseInstructorSummary[];
}

export interface CourseListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** GET /courses — Paginated datatable response. */
export interface CourseListResponse {
  data: CourseListItem[];
  meta: CourseListMeta;
}

/** GET /courses/:courseId — Course metadata & viewer context. */
export interface CourseDetailResponse {
  course: CourseListItem & {
    thumbnailUrl: string | null;
    deliveryMode: CourseDeliveryMode | string | null;
    description: string | null;
    metadata: CourseMetadata | null;
    settings: Record<string, unknown>;
    instructors: CourseInstructorSummary[];
  };
  viewer: CourseViewerState;
}

export interface LessonProgressSummary {
  status: ProgressStatus | (string & {});
  progressPercent: number;
  completedBlocks: number;
  requiredBlocks: number;
  timeSpentSeconds: number;
  completedAt: string | null;
}

/** GET /courses/:courseId/lessons — Lightweight lesson metadata item. */
export interface CourseLessonMeta {
  id: string;
  title: string;
  description: string | null;
  sortOrder: number;
  status: LessonStatus | (string & {});
  isPreview: boolean;
  estimatedMinutes: number | null;
  locked: boolean;
  progress: LessonProgressSummary | null;
}

/** GET /courses/:courseId/lessons — Lesson list response. */
export interface CourseLessonsResponse {
  lessons: CourseLessonMeta[];
}

/** Block row returned inside GET /courses/:courseId/:lessonId. */
export interface CourseLessonBlockDetail {
  id: string;
  tenantId: string;
  blockType: LessonBlockType;
  sortOrder: number;
  title: string | null;
  bodyMarkdown: string | null;
  resourceProvider: ResourceProvider | null;
  resourceUrl: string | null;
  resourceName: string | null;
  mimeType: string | null;
  sizeBytes: number | null;
  durationSeconds: number | null;
  refType: string | null;
  refId: string | null;
  config: Record<string, unknown>;
  isRequired: boolean;
  effectiveEndDate: string | null;
  createdAt: string;
  createdBy: string | null;
  updatedAt: string;
  updatedBy: string | null;
  status: ProgressStatus | null;
}

export interface CourseLessonDetail {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  sortOrder: number;
  status: LessonStatus | (string & {});
  isPreview: boolean;
  estimatedMinutes: number | null;
  createdAt: string;
  updatedAt: string;
  locked: boolean;
  progress: LessonProgressSummary | null;
  blocks: CourseLessonBlockDetail[];
}

/** GET /courses/:courseId/:lessonId — Full single-lesson payload. */
export interface CourseLessonDetailResponse {
  course: {
    id: string;
    title: string;
    slug: string;
    status: CourseStatus | (string & {});
    isSequentialUnlock: boolean;
  };
  viewer: CourseViewerState;
  lesson: CourseLessonDetail;
}

export type CourseEnrollmentParams = {
  q?: string;
  status?: string;
  page?: string;
  limit?: string;
};

export type EnrolledStudentItem = {
  enrollmentId: string;
  membershipId: string;
  status: string;
  enrolledAt: string;
  dueDate: string | null;
  startedAt: string | null;
  lastAccessedAt: string | null;
  completedAt: string | null;
  progressPercent: number | null;
  completedLessons: number | null;
  totalLessons: number | null;
  displayName: string | null;
  admissionNo: string | null;
  avatarUrl: string | null;
  email: string;
};

export type CourseEnrollmentsResponse = {
  data: EnrolledStudentItem[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};
