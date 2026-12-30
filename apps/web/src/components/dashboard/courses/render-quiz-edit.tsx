import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, HelpCircle, Loader2, Sparkles } from "lucide-react";
import { useParams, useSearch } from "@tanstack/react-router";
import { clientFetch } from "@/lib/api.client";
import { courseKeys } from "#/queries/courses";
import { Badge } from "#/components/ui/badge.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "#/components/ui/card.tsx";
import { Checkbox } from "#/components/ui/checkbox.tsx";
import { Field, FieldLabel } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";
import { Textarea } from "#/components/ui/textarea.tsx";
import { toast } from "#/components/ui/toast.tsx";
import type { BlockFormDraft } from "../forms/course-edit/content/renderBlockEdit";

type QuizOptionKey = "option1" | "option2" | "option3" | "option4";

const OPTION_KEYS: QuizOptionKey[] = [
  "option1",
  "option2",
  "option3",
  "option4",
];

type CreateQuizPayload = {
  blockId: string;
  quizType: "LESSON";
  courseId?: string;
  lessonId?: string;
  title: string;
  question: string;
  options: Record<QuizOptionKey, string>;
  correctOption: QuizOptionKey;
  hint?: string | null;
};

type UpdateQuizPayload = {
  title: string;
  question: string;
  options: Record<QuizOptionKey, string>;
  correctOption: QuizOptionKey;
  hint?: string | null;
};

type QuizMutationResponse = {
  id?: string;
  quizId?: string;
};

type GetQuizResponse = {
  id: string;
  quizType: "LESSON" | "DAILY_CHALLENGE" | "PRACTICE";
  courseId: string | null;
  lessonId: string | null;
  title: string;
  question: string;
  options: Record<QuizOptionKey, string>;
  correctOption?: QuizOptionKey;
  hint: string | null;
};

type QuizBlockFieldsProps = {
  blockId: string;
  courseId?: string;
  lessonId?: string;
  refId?: string;
  draft: BlockFormDraft;
  onChange: <T extends keyof BlockFormDraft>(
    field: T,
    value: BlockFormDraft[T],
  ) => void;
};

export function RenderQuizEdit({
  blockId,
  courseId: courseIdProp,
  lessonId: lessonIdProp,
  refId,
  draft,
  onChange,
}: QuizBlockFieldsProps) {
  const queryClient = useQueryClient();
  const params = useParams({
    from: "/_authenticated/app/courses/_/$courseId/edit",
  });
  const search = useSearch({
    from: "/_authenticated/app/courses/_/$courseId/edit",
  });

  const courseId = courseIdProp ?? params.courseId;
  const lessonId = lessonIdProp ?? search.lessonId;
  const linkedQuizId = (draft.refId || refId || "").trim();

  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<Record<QuizOptionKey, string>>({
    option1: "",
    option2: "",
    option3: "",
    option4: "",
  });
  const [correctOption, setCorrectOption] = useState<QuizOptionKey>("option1");
  const [hint, setHint] = useState("");

  const quizQuery = useQuery({
    queryKey: [...courseKeys.lesson(courseId, lessonId!), "quiz", linkedQuizId],
    queryFn: () =>
      clientFetch<GetQuizResponse>(
        `/api/v1/courses/${courseId}/lessons/${lessonId}/quizzes/${linkedQuizId}`,
      ),
    enabled: Boolean(courseId && lessonId && linkedQuizId),
  });

  useEffect(() => {
    if (!quizQuery.data) return;
    setQuestion(quizQuery.data.question);
    setOptions({
      option1: quizQuery.data.options.option1,
      option2: quizQuery.data.options.option2,
      option3: quizQuery.data.options.option3,
      option4: quizQuery.data.options.option4,
    });
    if (quizQuery.data.correctOption) {
      setCorrectOption(quizQuery.data.correctOption);
    }
    setHint(quizQuery.data.hint ?? "");
  }, [quizQuery.data]);

  const createQuizMutation = useMutation({
    mutationFn: (payload: CreateQuizPayload) =>
      clientFetch<QuizMutationResponse>(
        `/api/v1/courses/${courseId}/lessons/${lessonId}/quizzes`,
        {
          method: "POST",
          body: payload,
        },
      ),
    onSuccess: async (data) => {
      const quizId = data.quizId ?? data.id;
      if (quizId) {
        onChange("refId", quizId);
      }
      await queryClient.invalidateQueries({
        queryKey: courseKeys.lesson(courseId, lessonId!),
      });
      toast.add({
        title: "Quiz created & linked",
        description: `Linked quiz ID ${quizId}.`,
        type: "success",
      });
    },
    onError: () => {
      toast.add({
        title: "Failed to create quiz",
        description: "Check the question and all 4 options, then try again.",
        type: "error",
      });
    },
  });

  const updateQuizMutation = useMutation({
    mutationFn: (payload: UpdateQuizPayload) =>
      clientFetch<QuizMutationResponse>(
        `/api/v1/courses/${courseId}/lessons/${lessonId}/quizzes/${linkedQuizId}`,
        {
          method: "PATCH",
          body: payload,
        },
      ),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [
            ...courseKeys.lesson(courseId, lessonId!),
            "quiz",
            linkedQuizId,
          ],
        }),
        queryClient.invalidateQueries({
          queryKey: courseKeys.lesson(courseId, lessonId!),
        }),
      ]);
      toast.add({
        title: "Quiz updated",
        description: `Updated quiz ${linkedQuizId}.`,
        type: "success",
      });
    },
    onError: () => {
      toast.add({
        title: "Failed to update quiz",
        description: "Check the question and all 4 options, then try again.",
        type: "error",
      });
    },
  });

  const isSaving = createQuizMutation.isPending || updateQuizMutation.isPending;

  const canSave =
    Boolean(courseId && lessonId) &&
    question.trim().length > 0 &&
    OPTION_KEYS.every((key) => options[key].trim().length > 0);

  const handleSaveQuiz = () => {
    if (!canSave || isSaving) return;

    const trimmedTitle = draft.title.trim() || "Lesson Quiz";
    const trimmedQuestion = question.trim();
    const trimmedOptions: Record<QuizOptionKey, string> = {
      option1: options.option1.trim(),
      option2: options.option2.trim(),
      option3: options.option3.trim(),
      option4: options.option4.trim(),
    };
    const normalizedHint = hint.trim() || null;

    if (linkedQuizId) {
      updateQuizMutation.mutate({
        title: trimmedTitle,
        question: trimmedQuestion,
        options: trimmedOptions,
        correctOption,
        hint: normalizedHint,
      });
      return;
    }

    createQuizMutation.mutate({
      quizType: "LESSON",
      blockId,
      courseId,
      lessonId,
      title: trimmedTitle,
      question: trimmedQuestion,
      options: trimmedOptions,
      correctOption,
      hint: normalizedHint,
    });
  };

  return (
    <div className="space-y-4">
      {/* Currently linked Quiz ID (locked once linked) */}
      <Field>
        <FieldLabel htmlFor={`block-ref-${blockId}`}>Linked Quiz ID</FieldLabel>
        <div className="flex items-center gap-2">
          <Input
            id={`block-ref-${blockId}`}
            value={linkedQuizId}
            disabled
            readOnly
            aria-readonly="true"
            placeholder="Assigned automatically after creating quiz"
            className="font-mono text-xs disabled:opacity-80"
          />
          {linkedQuizId && (
            <Badge
              variant="secondary"
              className="shrink-0 gap-1 border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            >
              <CheckCircle2 className="size-3" />
              Linked
            </Badge>
          )}
        </div>
      </Field>

      {/* Inline Quiz Builder */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="size-4 text-muted-foreground" />
            <CardTitle className="font-medium">
              {linkedQuizId ? "Quiz Details" : "Create Quiz"}
            </CardTitle>
            {quizQuery.isFetching && (
              <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
            )}
          </div>
          <Badge variant="outline">Single Choice</Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          {quizQuery.isError && linkedQuizId && (
            <p className="text-xs text-destructive">
              Could not load quiz data for this ID.
            </p>
          )}

          <Field>
            <FieldLabel htmlFor={`quiz-question-${blockId}`}>
              Question
            </FieldLabel>
            <Textarea
              id={`quiz-question-${blockId}`}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Write the quiz question here..."
              className="resize-y"
              rows={3}
              disabled={quizQuery.isLoading}
            />
          </Field>

          <div className="space-y-2.5">
            <Label className="text-sm font-medium text-muted-foreground">
              Options (check the correct answer)
            </Label>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {OPTION_KEYS.map((key, index) => {
                const isSelected = correctOption === key;
                return (
                  <div
                    key={key}
                    className={`flex items-center gap-2.5 rounded-lg border p-2.5 transition-colors ${
                      isSelected
                        ? "border-emerald-500/50 bg-emerald-500/5"
                        : "border-border bg-background"
                    }`}
                  >
                    <Checkbox
                      id={`quiz-${blockId}-${key}-correct`}
                      checked={isSelected}
                      onCheckedChange={() => setCorrectOption(key)}
                      disabled={quizQuery.isLoading}
                    />
                    <Label
                      htmlFor={`quiz-${blockId}-${key}-correct`}
                      className="sr-only"
                    >
                      Mark Option {index + 1} as correct
                    </Label>
                    <Input
                      id={`quiz-${blockId}-${key}`}
                      value={options[key]}
                      onChange={(e) =>
                        setOptions((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }))
                      }
                      placeholder={`Option ${index + 1}`}
                      disabled={quizQuery.isLoading}
                      className="border-0 bg-transparent px-1 shadow-none focus-visible:ring-0"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <Field>
            <FieldLabel htmlFor={`quiz-hint-${blockId}`}>
              Hint (optional)
            </FieldLabel>
            <Input
              id={`quiz-hint-${blockId}`}
              value={hint}
              onChange={(e) => setHint(e.target.value)}
              placeholder="Shown if a learner picks the wrong answer"
              disabled={quizQuery.isLoading}
            />
          </Field>

          <div className="flex justify-end pt-1">
            <Button
              type="button"
              disabled={!canSave || isSaving || quizQuery.isLoading}
              onClick={handleSaveQuiz}
            >
              {isSaving ? (
                <>
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                  {linkedQuizId ? "Updating Quiz..." : "Creating Quiz..."}
                </>
              ) : (
                <>
                  <Sparkles className="mr-1.5 size-4" />
                  {linkedQuizId ? "Save Quiz Changes" : "Create & Link Quiz"}
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
