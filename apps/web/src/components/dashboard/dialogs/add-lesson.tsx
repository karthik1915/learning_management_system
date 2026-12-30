import { useState, type ReactElement } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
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
import { toast } from "#/components/ui/toast.tsx";
import { courseMutations } from "#/queries/courses";

export type CreateLessonInput = {
  title: string;
  description?: string;
};

export interface AddLessonDialogProps {
  courseId: string;
  /** Optional controlled open state (e.g. triggered from outside). */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Optional custom trigger; defaults to an "Add Lesson" button when uncontrolled. */
  trigger?: ReactElement;
  onSuccess?: (lessonId?: string) => void;
}

export function AddLessonDialog({
  courseId,
  open: controlledOpen,
  onOpenChange: setControlledOpen,
  trigger,
}: AddLessonDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const isOpen = controlledOpen ?? uncontrolledOpen;

  const resetForm = () => {
    setTitle("");
    setDescription("");
  };

  const setOpen = (nextOpen: boolean) => {
    setControlledOpen?.(nextOpen);
    if (controlledOpen === undefined) {
      setUncontrolledOpen(nextOpen);
    }
    if (!nextOpen) {
      resetForm();
    }
  };

  const mutation = useMutation({
    ...courseMutations.addLesson(),
    onSettled: () => setOpen(false),
    onError: () => {
      toast.add({
        title: "Failed to create lesson",
        description: "Please check your input and try again.",
      });
    },
  });

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!courseId || !trimmedTitle || mutation.isPending) return;

    mutation.mutate({
      courseId,
      payload: {
        title: trimmedTitle,
        ...(description.trim() ? { description: description.trim() } : {}),
      },
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {controlledOpen === undefined && (
        <DialogTrigger
          render={
            trigger ?? (
              <Button type="button">
                <Plus className="size-4" />
                Add Lesson
              </Button>
            )
          }
        />
      )}

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Lesson</DialogTitle>
          <DialogDescription>
            Create a lesson shell. Ordering is assigned automatically and blocks
            can be added next.
          </DialogDescription>
        </DialogHeader>

        <form
          id="create-lesson-form"
          onSubmit={handleSubmit}
          className="space-y-4 py-2"
        >
          <Field>
            <FieldLabel htmlFor="lesson-title">Title</FieldLabel>
            <Input
              id="lesson-title"
              name="title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Multi-tenant RLS & Composite Keys"
              autoFocus
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="lesson-description">
              Description (Optional)
            </FieldLabel>
            <Input
              id="lesson-description"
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
            form="create-lesson-form"
            disabled={mutation.isPending || !title.trim()}
          >
            {mutation.isPending ? "Creating..." : "Create Lesson"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
