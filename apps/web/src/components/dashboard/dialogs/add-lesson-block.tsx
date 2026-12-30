import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  CourseLessonBlockDetail,
  LessonBlockType,
  ResourceProvider,
} from "@lms/types/courses";
import { clientFetch } from "@/lib/api.client";
import { courseKeys } from "#/queries/courses";
import { Button } from "#/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog.tsx";
import { Checkbox } from "#/components/ui/checkbox.tsx";
import { Field, FieldLabel } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";
import {
  NativeSelect,
  NativeSelectOption,
} from "#/components/ui/native-select.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { toast } from "#/components/ui/toast.tsx";

export type AddLessonBlockPayload = {
  blockType: LessonBlockType;
  title?: string | null;
  bodyMarkdown?: string | null;
  resourceProvider?: ResourceProvider | null;
  resourceUrl?: string | null;
  refId?: string | null;
  isRequired?: boolean;
};

type AddLessonBlockResponse = {
  id: string;
  block: CourseLessonBlockDetail;
};

type AddBlockDialogProps = {
  courseId: string;
  lessonId: string;
  onCreated?: (block: CourseLessonBlockDetail) => void;
};

const BLOCK_TYPES: LessonBlockType[] = [
  "TEXT",
  "VIDEO",
  "DOCUMENT",
  "LINK",
  "CODING",
  "QUIZ",
];

export function AddBlockDialog({
  courseId,
  lessonId,
  onCreated,
}: AddBlockDialogProps) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const [blockType, setBlockType] = useState<LessonBlockType>("TEXT");
  const [title, setTitle] = useState("");
  const [bodyMarkdown, setBodyMarkdown] = useState("");
  const [resourceProvider, setResourceProvider] = useState<
    ResourceProvider | ""
  >("YOUTUBE");
  const [resourceUrl, setResourceUrl] = useState("");
  const [refId, setRefId] = useState("");
  const [isRequired, setIsRequired] = useState(true);

  const resetForm = () => {
    setBlockType("TEXT");
    setTitle("");
    setBodyMarkdown("");
    setResourceProvider("YOUTUBE");
    setResourceUrl("");
    setRefId("");
    setIsRequired(true);
  };

  const addBlockMutation = useMutation({
    mutationKey: [...courseKeys.lesson(courseId, lessonId), "add-block"],
    mutationFn: (payload: AddLessonBlockPayload) =>
      clientFetch<AddLessonBlockResponse>(
        `/api/v1/courses/${courseId}/lessons/${lessonId}/blocks`,
        {
          method: "POST",
          body: payload,
        },
      ),
    onSuccess: async (data) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: courseKeys.lesson(courseId, lessonId),
        }),
        queryClient.invalidateQueries({
          queryKey: courseKeys.lessons(courseId),
        }),
      ]);
      toast.add({
        title: "Block added",
        description: `Added ${data.block.blockType.toLowerCase()} block to the lesson.`,
        type: "success",
      });
      onCreated?.(data.block);
      resetForm();
      setOpen(false);
    },
    onError: () => {
      toast.add({
        title: "Failed to add block",
        description:
          "Check the required fields for the selected type and retry.",
        type: "error",
      });
    },
  });

  const handleTypeChange = (nextType: LessonBlockType) => {
    setBlockType(nextType);
    if (nextType === "VIDEO" && !resourceProvider) {
      setResourceProvider("YOUTUBE");
    } else if (nextType === "DOCUMENT") {
      setResourceProvider("UPLOAD");
    } else if (nextType === "LINK") {
      setResourceProvider("EXTERNAL");
    }
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();

    const basePayload: AddLessonBlockPayload = {
      blockType,
      title: title.trim() || null,
      isRequired,
    };

    let payload: AddLessonBlockPayload;

    switch (blockType) {
      case "TEXT":
        payload = {
          ...basePayload,
          bodyMarkdown,
        };
        break;
      case "VIDEO":
        payload = {
          ...basePayload,
          resourceProvider: resourceProvider || "YOUTUBE",
          resourceUrl: resourceUrl.trim(),
        };
        break;
      case "DOCUMENT":
        payload = {
          ...basePayload,
          resourceProvider: "UPLOAD",
          resourceUrl: resourceUrl.trim(),
        };
        break;
      case "LINK":
        payload = {
          ...basePayload,
          resourceProvider: "EXTERNAL",
          resourceUrl: resourceUrl.trim(),
        };
        break;
      case "CODING":
      case "QUIZ":
        payload = {
          ...basePayload,
          refId: refId.trim(),
        };
        break;
    }

    await addBlockMutation.mutateAsync(payload);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (!nextOpen && !addBlockMutation.isPending) {
          resetForm();
        }
      }}
    >
      <DialogTrigger render={<Button type="button">Add Block</Button>} />

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Lesson Block</DialogTitle>
          <DialogDescription>
            Append a new block to the end of this lesson.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="new-block-type">Block Type</FieldLabel>
              <NativeSelect
                id="new-block-type"
                value={blockType}
                onChange={(e) =>
                  handleTypeChange(e.target.value as LessonBlockType)
                }
              >
                {BLOCK_TYPES.map((type) => (
                  <NativeSelectOption key={type} value={type}>
                    {type}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </Field>

            <Field>
              <FieldLabel htmlFor="new-block-title">Title</FieldLabel>
              <Input
                id="new-block-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional heading"
              />
            </Field>
          </div>

          {blockType === "TEXT" && (
            <Field>
              <FieldLabel htmlFor="new-block-markdown">
                Content (Markdown)
              </FieldLabel>
              <Textarea
                id="new-block-markdown"
                required
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                placeholder="Write lesson content..."
              />
            </Field>
          )}

          {blockType === "VIDEO" && (
            <div className="space-y-4">
              <Field>
                <FieldLabel htmlFor="new-block-provider">Provider</FieldLabel>
                <NativeSelect
                  id="new-block-provider"
                  value={resourceProvider}
                  onChange={(e) =>
                    setResourceProvider(e.target.value as ResourceProvider)
                  }
                >
                  <NativeSelectOption value="YOUTUBE">
                    YouTube
                  </NativeSelectOption>
                  <NativeSelectOption value="VIMEO">Vimeo</NativeSelectOption>
                  <NativeSelectOption value="UPLOAD">Upload</NativeSelectOption>
                  <NativeSelectOption value="EXTERNAL">
                    External
                  </NativeSelectOption>
                </NativeSelect>
              </Field>

              <Field>
                <FieldLabel htmlFor="new-block-url">Video URL</FieldLabel>
                <Input
                  id="new-block-url"
                  type="url"
                  required
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>
            </div>
          )}

          {(blockType === "DOCUMENT" || blockType === "LINK") && (
            <Field>
              <FieldLabel htmlFor="new-block-url">
                {blockType === "DOCUMENT" ? "Document URL" : "Destination URL"}
              </FieldLabel>
              <Input
                id="new-block-url"
                type="url"
                required
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                placeholder="https://..."
              />
            </Field>
          )}

          {(blockType === "CODING" || blockType === "QUIZ") && (
            <Field>
              <FieldLabel htmlFor="new-block-ref-id">
                {blockType === "CODING" ? "Problem Reference ID" : "Quiz ID"}
              </FieldLabel>
              <Input
                id="new-block-ref-id"
                required
                value={refId}
                onChange={(e) => setRefId(e.target.value)}
                placeholder="UUID of linked record"
              />
            </Field>
          )}

          <div className="flex items-center gap-2">
            <Checkbox
              id="new-block-required"
              checked={isRequired}
              onCheckedChange={(checked) => setIsRequired(checked === true)}
            />
            <Label htmlFor="new-block-required">
              Required for lesson completion
            </Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={addBlockMutation.isPending}
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={addBlockMutation.isPending}>
              {addBlockMutation.isPending ? "Adding..." : "Create Block"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
