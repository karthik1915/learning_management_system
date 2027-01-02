export type ProgressErrorCode =
  | "ENROLLMENT_NOT_FOUND"
  | "ENROLLMENT_INACTIVE"
  | "LESSON_NOT_FOUND"
  | "NO_PUBLISHED_LESSONS";

export class ProgressServiceError extends Error {
  constructor(
    public readonly code: ProgressErrorCode,
    message: string,
    public readonly statusCode: 400 | 404 | 409 = 400,
  ) {
    super(message);
    this.name = "ProgressServiceError";
  }
}
