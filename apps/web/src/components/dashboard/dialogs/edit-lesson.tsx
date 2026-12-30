import { useEffect, useState, type FormEvent, type ReactElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { clientFetch } from "@/lib/api.client";
import { courseKeys } from "#/queries/courses";
import { Button } from "#/components/ui/button.tsx";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog.tsx";
import { Field, FieldLabel } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { toast } from "#/components/ui/toast.tsx";

export type UpdateLessonPayload = {
  title: string;
  description?: string | null;
};

export interface EditLessonDialogProps {
  courseId: string;
  lessonId: string;
  title: string;
  description?: string | null;
  /** Optional controlled open state (e.g. triggered from outside). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional custom trigger; defaults to an "Edit Lesson" button when uncontrolled. */
  trigger?: ReactElement;
  onSuccess?: (lessonId: string) => void;
}

export function EditLessonDialog({
  courseId,
  lessonId,
  title: initialTitle,
  description: initialDescription,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  trigger,
  onSuccess,
}: EditLessonDialogProps) {
  const queryClient = useQueryClient();
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [title, setTitle] = useState(initialTitle);
  const [description, setDescription] = useState(initialDescription ?? "");

  const isOpen = controlledOpen ?? uncontrolledOpen;

  const syncForm = () => {
    setTitle(initialTitle);
    setDescription(initialDescription ?? "");
  };

  useEffect(() => {
    if (isOpen) {
      syncForm();
    }
  }, [isOpen, initialTitle, initialDescription]);

  const setOpen = (nextOpen: boolean) => {
    setControlledOpen?.(nextOpen);
    if (controlledOpen === undefined) {
      setUncontrolledOpen(nextOpen);
    }
    if (!nextOpen) {
      syncForm();
    }
  };

  const mutation = useMutation({
    mutationKey: [...courseKeys.lesson(courseId, lessonId), "update"],
    mutationFn: (payload: UpdateLessonPayload) =>
      clientFetch<{ id: string }>(
        `/api/v1/courses/${courseId}/lessons/${lessonId}`,
        {
          method: "PATCH",
          body: payload,
        },
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: courseKeys.lesson(courseId, lessonId),
        }),
        queryClient.invalidateQueries({
          queryKey: courseKeys.lessons(courseId),
        }),
        queryClient.invalidateQueries({
          queryKey: courseKeys.detail(courseId),
        }),
      ]);
      toast.add({
        title: "Lesson updated",
        description: "Title and description were saved.",
        type: "success",
      });
      onSuccess?.(lessonId);
      setOpen(false);
    },
    onError: () => {
      toast.add({
        title: "Failed to update lesson",
        description: "Please check your input and try again.",
        type: "error",
      });
    },
  });

  const handleSubmit = (e: any) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!courseId || !lessonId || !trimmedTitle || mutation.isPending) return;

    mutation.mutate({
      title: trimmedTitle,
      description: description.trim() || null,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {controlledOpen === undefined && (
        <DialogTrigger
          render={
            trigger ?? (
              <Button type="button" variant="outline">
                <Pencil className="size-4" />
                Edit Lesson
              </Button>
            )
          }
        />
      )}

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Lesson</DialogTitle>
          <DialogDescription>
            Update the lesson title and optional curriculum summary.
          </DialogDescription>
        </DialogHeader>

        <form
          id={`edit-lesson-form-${lessonId}`}
          onSubmit={handleSubmit}
          className="space-y-4 py-2"
        >
          <Field>
            <FieldLabel htmlFor={`edit-lesson-title-${lessonId}`}>
              Title
            </FieldLabel>
            <Input
              id={`edit-lesson-title-${lessonId}`}
              name="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Multi-tenant RLS & Composite Keys"
              autoFocus
            />
          </Field>

          <Field>
            <FieldLabel htmlFor={`edit-lesson-description-${lessonId}`}>
              Description (Optional)
            </FieldLabel>
            <Textarea
              id={`edit-lesson-description-${lessonId}`}
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary shown in the curriculum"
            />
          </Field>
        </form>

        <DialogFooter className="border-t border-border pt-4">
          <DialogClose render={<Button variant="outline">Cancel</Button>} />
          <Button
            type="submit"
            form={`edit-lesson-form-${lessonId}`}
            disabled={mutation.isPending || !title.trim()}
          >
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
