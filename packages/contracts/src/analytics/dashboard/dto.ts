import { z } from "zod";

export const studentDashboardCourseSchema = z.object({
  enrollmentId: z.uuid(),
  courseId: z.uuid(),
  title: z.string(),
  thumbnailUrl: z.string().nullable(),
  status: z.enum(["ACTIVE", "COMPLETED", "DROPPED"]),
  progressPercent: z.number().min(0).max(100),
  completedLessons: z.number().int().nonnegative(),
  totalLessons: z.number().int().nonnegative(),
  lastAccessedAt: z.string().nullable(),
});

export const studentDashboardDtoSchema = z.object({
  role: z.literal("STUDENT"),
  summary: z.object({
    enrolledCourses: z.number().int().nonnegative(),
    completedCourses: z.number().int().nonnegative(),
    averageProgressPercent: z.number().min(0).max(100),
    studyMinutesLast7Days: z.number().int().nonnegative().default(0),
  }),
  courses: z.array(studentDashboardCourseSchema),
});

export const adminDashboardDtoSchema = z.object({
  role: z.literal("ADMIN"),
  summary: z.object({
    totalMembers: z.number().int().nonnegative(),
    activeCourses: z.number().int().nonnegative(),
    activeEnrollments: z.number().int().nonnegative(),
  }),
});

export const dashboardResponseSchema = z.discriminatedUnion("role", [
  studentDashboardDtoSchema,
  adminDashboardDtoSchema,
]);

export type StudentDashboardCourse = z.infer<
  typeof studentDashboardCourseSchema
>;
export type StudentDashboardDto = z.infer<typeof studentDashboardDtoSchema>;
export type AdminDashboardDto = z.infer<typeof adminDashboardDtoSchema>;
export type DashboardResponse = z.infer<typeof dashboardResponseSchema>;
