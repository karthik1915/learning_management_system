import { useEffect, useState } from "react";
import { useParams } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { Save } from "lucide-react";
import { Button } from "#/components/ui/button.tsx";

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card.tsx";

import { Field } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";

import { Textarea } from "#/components/ui/textarea.tsx";

import {
  NativeSelect,
  NativeSelectOption,
} from "#/components/ui/native-select.tsx";

import { courseMutations, courseQueries } from "#/queries/courses.ts";

export function CourseDataCard() {
  const queryClient = useQueryClient();

  // Get the courseId from the URL parameters
  const { courseId } = useParams({
    from: "/_authenticated/app/courses/_/$courseId/edit",
  });

  // Fetch the course details using the courseId
  const { data, status } = useQuery(courseQueries.detail(courseId));

  // Mutation to update the course data
  const updateCourseData = useMutation(
    courseMutations.updateCourseData(queryClient),
  );

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState("");

  useEffect(() => {
    if (!data?.course) return;
    setTitle(data.course.title ?? "");
    setSlug(data.course.slug ?? "");
    setSummary(data.course.summary ?? "");
    setDescription(data.course.description ?? "");
    setLevel(data.course.level ?? "BEGINNER");
  }, [data?.course]);

  // !TODO
  if (status === "pending") return <div>Loading</div>;
  if (status === "error") return <div>Error</div>;

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const payload = {
      title: title.trim(),
      slug: slug.trim(),
      summary: summary.trim(),
      description: description.trim(),
      level,
    };

    updateCourseData.mutate({
      courseId: data.course.id ?? courseId,
      payload,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Data</CardTitle>
      </CardHeader>

      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <Field className="space-y-1">
            <Label htmlFor="course-data-title" className="ml-1">
              Course Title
            </Label>
            <Input
              id="course-data-title"
              name="title"
              required
              minLength={2}
              placeholder="Course Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field className="space-y-1">
              <Label htmlFor="course-data-slug" className="ml-1">
                URL Slug
              </Label>
              <Input
                id="course-data-slug"
                name="slug"
                required
                pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                placeholder="course-slug"
                className="font-mono text-xs"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
              />
            </Field>

            <Field className="space-y-1">
              <Label htmlFor="course-data-level" className="ml-1">
                Level
              </Label>
              <NativeSelect
                id="course-data-level"
                name="level"
                required
                value={level}
                onChange={(e) => setLevel(e.target.value)}
              >
                <NativeSelectOption value="BEGINNER">
                  Beginner
                </NativeSelectOption>
                <NativeSelectOption value="INTERMEDIATE">
                  Intermediate
                </NativeSelectOption>
                <NativeSelectOption value="ADVANCED">
                  Advanced
                </NativeSelectOption>
              </NativeSelect>
            </Field>
          </div>

          <Field className="space-y-1">
            <Label htmlFor="course-data-description" className="ml-1">
              Description
            </Label>
            <Textarea
              id="course-data-description"
              name="description"
              required
              rows={3}
              placeholder="Detailed description of the course..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>

          <Field className="space-y-1">
            <Label htmlFor="course-data-summary" className="ml-1">
              Summary
            </Label>
            <Textarea
              id="course-data-summary"
              name="summary"
              required
              rows={3}
              placeholder="Short overview of what learners will cover..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </Field>
        </CardContent>

        <CardFooter className="mt-4 flex justify-end border-t border-border">
          <Button type="submit" disabled={updateCourseData.isPending}>
            <Save className="size-4" />
            {updateCourseData.isPending ? "Saving..." : "Save"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
