import {
  mutationOptions,
  queryOptions,
  type QueryClient,
} from '@tanstack/react-query'
import { clientFetch, type QueryParamValue } from '@/lib/api.client'

import type {
  CourseDetailResponse,
  CourseLessonDetailResponse,
  CourseLessonsResponse,
  CourseListResponse,
} from '@lms/types/courses'
import { toast } from '#/components/ui/toast.tsx'

export type CourseListParams = Record<string, string | undefined>

const ALLOWED_KEYS = new Set([
  'q',
  'status',
  'sortBy',
  'order',
  'page',
  'limit',
])

export type CreateDraftCourseInput = {
  title: string
  slug: string
}
export type CreateDraftCourseResponse = {
  id: string
}

export function toCourseQueryParams(
  params: CourseListParams = {},
): Record<string, string> {
  const normalized: Record<string, string> = {}

  for (const [key, raw] of Object.entries(params)) {
    if (!ALLOWED_KEYS.has(key) || raw === undefined) continue
    const trimmed = raw.trim()
    if (trimmed !== '') {
      normalized[key] = trimmed
    }
  }

  return normalized
}

export const courseKeys = {
  all: ['courses'] as const,
  lists: () => [...courseKeys.all, 'list'] as const,
  list: (params: Record<string, string> = {}) =>
    [...courseKeys.lists(), toCourseQueryParams(params)] as const,
  details: () => [...courseKeys.all, 'detail'] as const,
  detail: (id: string) => [...courseKeys.details(), id] as const,
  lessonLists: () => [...courseKeys.all, 'lessons'] as const,
  lessons: (courseId: string) =>
    [...courseKeys.lessonLists(), courseId] as const,
  lessonSingle: () => [...courseKeys.all, 'lesson'] as const,
  lesson: (courseId: string, lessonId: string) =>
    [...courseKeys.lessonSingle(), courseId, lessonId] as const,
}

export const courseQueries = {
  // List all the courses available
  list: (params: CourseListParams = {}) => {
    const query = toCourseQueryParams(params)
    return queryOptions({
      queryKey: courseKeys.list(query),
      queryFn: () =>
        clientFetch<CourseListResponse>('/api/v1/courses', {
          query: query as Record<string, QueryParamValue>,
        }),
    })
  },

  // Get the full course details
  detail: (id: string) =>
    queryOptions({
      queryKey: courseKeys.detail(id),
      queryFn: () => clientFetch<CourseDetailResponse>(`/api/v1/courses/${id}`),
      enabled: Boolean(id),
    }),

  // Get available lessons for the course
  lessons: (courseId: string) =>
    queryOptions({
      queryKey: courseKeys.lessons(courseId),
      queryFn: () =>
        clientFetch<CourseLessonsResponse>(
          `/api/v1/courses/${courseId}/lessons`,
        ),
      enabled: Boolean(courseId),
      staleTime: 30_000,
    }),

  // Get the course's lesson details
  lesson: (courseId: string, lessonId: string) =>
    queryOptions({
      queryKey: courseKeys.lesson(courseId, lessonId),
      queryFn: () =>
        clientFetch<CourseLessonDetailResponse>(
          `/api/v1/courses/${courseId}/lessons/${lessonId}`,
        ),
      enabled: Boolean(courseId) && Boolean(lessonId),
      staleTime: 30_000,
    }),
}

export const courseMutations = {
  createDraft: (queryClient?: QueryClient) =>
    mutationOptions({
      mutationKey: [...courseKeys.all, 'create-draft'] as const,
      mutationFn: async (payload: CreateDraftCourseInput) => {
        const data = await clientFetch<CreateDraftCourseResponse>(
          '/api/v1/courses/create-draft',
          {
            method: 'POST',
            body: payload,
          },
        )
        return data
      },
      onSuccess: async (data) => {
        if (data.id) {
          await queryClient?.invalidateQueries({
            queryKey: courseKeys.detail(data.id),
          })
        }
        await queryClient?.invalidateQueries({
          queryKey: courseKeys.lists(),
        })
      },
    }),

  updateCourseData: (queryClient?: QueryClient) =>
    mutationOptions({
      mutationKey: [...courseKeys.all, 'update-course'] as const,
      mutationFn: async ({
        courseId,
        payload,
      }: {
        courseId: string
        payload: any
      }) => {
        const data = await clientFetch<any>(`/api/v1/courses/${courseId}`, {
          method: 'PATCH',
          body: payload,
        })
        return data
      },
      onSuccess: async (data, variables) => {
        toast.add({
          title: 'Course Updated',
          description: 'The course data has been updated successfully.',
          type: 'success',
        })

        if (!queryClient) return

        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: courseKeys.detail(data.id),
          }),
          queryClient.invalidateQueries({
            queryKey: courseKeys.detail(variables.courseId),
          }),
          queryClient.invalidateQueries({
            queryKey: courseKeys.lists(),
          }),
        ])
      },
    }),

  addLesson: (queryClient?: QueryClient) =>
    mutationOptions({
      mutationKey: [...courseKeys.all, 'add-lesson'] as const,
      mutationFn: async ({
        courseId,
        payload,
      }: {
        courseId: string
        payload: any
      }) => {
        const data = await clientFetch<any>(
          `/api/v1/courses/${courseId}/add-lesson`,
          {
            method: 'POST',
            body: payload,
          },
        )
        return data
      },
      onSuccess: async (data, variables) => {
        toast.add({
          title: `Lesson: ${data.lesson.title} Added`,
          description: 'The lesson is added to the course and ready for edit',
          type: 'success',
        })

        if (!queryClient) return

        await Promise.all([
          queryClient.invalidateQueries({
            queryKey: courseKeys.lessons(variables.courseId),
          }),
          queryClient.invalidateQueries({
            queryKey: courseKeys.lessonLists(),
          }),
        ])
      },
    }),
}
