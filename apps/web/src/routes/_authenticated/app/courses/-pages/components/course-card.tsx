import { Link } from "@tanstack/react-router";
import { ArrowRight, Play } from "lucide-react";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import { Progress } from "#/components/ui/progress";
import { cn } from "#/lib/utils";
import { CourseListItem } from "@lms/types/courses";

function toPlainSnippet(markdown: string | null, max = 90) {
  if (!markdown) return "No description available yet.";
  const plain = markdown
    .replace(/[#*_`>-]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return plain.length > max ? `${plain.slice(0, max).trim()}…` : plain;
}

export interface CourseCardProps {
  course: CourseListItem;
}

export function CourseCard({ course }: CourseCardProps) {
  const isDraft = course.status === "DRAFT";
  const progress = Math.max(0, Math.min(100, course.progressPercentage ?? 0));

  return (
    <div className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-card transition-colors">
      {/* Thumbnail */}
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt={course.title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            No thumbnail
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <Badge
            variant={isDraft ? "outline" : "default"}
            className={cn(isDraft && "bg-background/90 backdrop-blur")}
          >
            {isDraft ? "Draft" : "Enrolled"}
          </Badge>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-4">
        <div className="space-y-1.5">
          <h3 className="line-clamp-1 text-lg font-semibold tracking-tight">
            {course.title}
          </h3>
          <p className="line-clamp-2 text-muted-foreground">
            {toPlainSnippet(course.summary)}
          </p>
        </div>

        <div className="space-y-3">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{course.lessonCount} lessons</span>
              <span className="font-medium text-foreground tabular-nums">
                {progress}%
              </span>
            </div>
            <Progress value={progress} className="h-1.5" />
          </div>

          <Button
            variant={progress > 0 ? "default" : "outline"}
            className="w-full justify-between"
            render={
              <Link
                to={`/app/courses/$courseId`}
                params={{ courseId: course.id }}
              >
                <span className="flex items-center gap-1.5">
                  <Play className="size-3.5" />
                  {progress > 0 ? "Continue learning" : "Start course"}
                </span>
                <ArrowRight className="size-3.5" />
              </Link>
            }
          />
        </div>
      </div>
    </div>
  );
}
