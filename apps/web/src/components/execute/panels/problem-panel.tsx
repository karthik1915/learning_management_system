"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  useExecuteSelector,
  type ProblemSubmission,
} from "#/context/execute.tsx";

const DIFFICULTY_STYLE = {
  EASY: "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400",
  MEDIUM:
    "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400",
  HARD: "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-400",
};

const SUBMISSION_STATUS_STYLE: Record<ProblemSubmission["status"], string> = {
  ACCEPTED:
    "bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400",
  WRONG_ANSWER:
    "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-400",
  RUNTIME_ERROR:
    "bg-rose-500/10 text-rose-700 border-rose-500/20 dark:text-rose-400",
  TIME_LIMIT:
    "bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400",
};

export function ProblemPanel() {
  const mode = useExecuteSelector((state) => state.mode);
  const problem = useExecuteSelector((state) => state.problem);

  const examples = problem.examples ?? [];
  const constraints = problem.constraints ?? [];
  const submissions = problem.submissions ?? [];

  return (
    <Tabs defaultValue="description" className="flex h-full flex-col gap-0">
      <TabsList className="m-2 w-fit shrink-0">
        <TabsTrigger value="description">Description</TabsTrigger>
        {mode === "course" ? (
          <TabsTrigger value="submissions">
            Submissions ({submissions.length})
          </TabsTrigger>
        ) : null}
      </TabsList>

      {/* Description Tab */}
      <TabsContent
        value="description"
        className="min-h-0 flex-1 space-y-6 overflow-auto p-4"
      >
        {/* Header: Module breadcrumb, Title, Difficulty */}
        <div className="space-y-2">
          {problem.meta?.moduleTitle ? (
            <h2 className="text-muted-foreground">
              {problem.meta.moduleTitle}
            </h2>
          ) : null}

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight">
              {problem.title || "Untitled"}
            </h1>
            {problem.difficulty ? (
              <span
                className={cn(
                  "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                  DIFFICULTY_STYLE[problem.difficulty],
                )}
              >
                {problem.difficulty}
              </span>
            ) : null}
          </div>
        </div>

        {/* Statement */}
        <div className="whitespace-pre-line text-sm leading-relaxed text-foreground/90">
          {problem.description || "No description provided."}
        </div>

        {/* Sample Cases */}
        {examples.length > 0 ? (
          <div className="space-y-3">
            <h2 className="text-sm font-semibold tracking-tight">Examples</h2>
            {examples.map((ex, idx) => (
              <div
                key={ex.id}
                className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-sm"
              >
                <p className="text-xs font-semibold text-muted-foreground">
                  Example {idx + 1}
                </p>
                <div className="space-y-1 font-mono text-xs">
                  <div>
                    <span className="font-semibold text-muted-foreground">
                      Input:{" "}
                    </span>
                    <span>{ex.input}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-muted-foreground">
                      Output:{" "}
                    </span>
                    <span>{ex.output}</span>
                  </div>
                </div>
                {ex.explanation ? (
                  <p className="pt-1 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      Explanation:{" "}
                    </span>
                    {ex.explanation}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        ) : null}

        {/* Constraints */}
        {constraints.length > 0 ? (
          <div className="space-y-2">
            <h2 className="text-sm font-semibold tracking-tight">
              Constraints
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 font-mono text-xs text-muted-foreground">
              {constraints.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </TabsContent>

      {/* Submissions Tab (Course mode) */}
      {mode === "course" ? (
        <TabsContent
          value="submissions"
          className="min-h-0 flex-1 overflow-auto p-4"
        >
          {submissions.length === 0 ? (
            <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border text-sm text-muted-foreground">
              No submissions yet. Run or submit your code to record an attempt.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-border bg-muted/50 text-xs font-medium text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2.5">Status</th>
                    <th className="px-3 py-2.5">Language</th>
                    <th className="px-3 py-2.5">Runtime</th>
                    <th className="px-3 py-2.5 text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {submissions.map((sub) => (
                    <tr
                      key={sub.id}
                      className="transition-colors hover:bg-muted/40"
                    >
                      <td className="px-3 py-2.5">
                        <span
                          className={cn(
                            "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium",
                            SUBMISSION_STATUS_STYLE[sub.status],
                          )}
                        >
                          {sub.status.replace("_", " ")}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs text-muted-foreground">
                        {sub.language}
                      </td>
                      <td className="px-3 py-2.5 font-mono text-xs tabular-nums text-muted-foreground">
                        {sub.runtimeMs != null ? `${sub.runtimeMs} ms` : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right text-xs tabular-nums text-muted-foreground">
                        {sub.submittedAt}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </TabsContent>
      ) : null}
    </Tabs>
  );
}
