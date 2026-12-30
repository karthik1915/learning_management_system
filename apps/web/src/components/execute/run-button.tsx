import { useMutation } from "@tanstack/react-query";

import { Button } from "../ui/button";

import {
  executeActions,
  useExecuteSelector,
  useExecuteStore,
} from "#/context/execute.tsx";

import { executeMutations } from "#/queries/execute.ts";
import { Loader, Play } from "@keyline-icons/react";

export const RunButton = () => {
  const store = useExecuteStore();
  const code = useExecuteSelector((s) => s.code);
  const problem = useExecuteSelector((s) => s.problem);
  const isRunning = useExecuteSelector((s) => s.isRunning);

  const runMutation = useMutation({
    ...executeMutations.runCode(),
    onMutate: () => {
      executeActions.setIsRunning(store, true);
      executeActions.setConsoleOutput(store, ["Running code..."]);
    },
    onSuccess: (result) => {
      const lines: string[] = [];
      if (result.stdout) lines.push(result.stdout);
      if (result.stderr) lines.push(`[stderr] ${result.stderr}`);
      if (result.compileOutput) lines.push(`[compile] ${result.compileOutput}`);
      if (lines.length === 0) {
        lines.push(
          result.status ? `Status: ${result.status}` : "Done (no output)",
        );
      }
      executeActions.setConsoleOutput(store, lines);
    },
    onError: (err) => {
      executeActions.appendConsoleOutput(store, `[error] ${err.message}`);
    },
    onSettled: () => {
      executeActions.setIsRunning(store, false);
    },
  });

  const handleRun = () => {
    if (!code.trim() || runMutation.isPending) return;
    runMutation.mutate({
      language: problem.language,
      code,
    });
  };

  return (
    <Button
      variant="outline"
      disabled={isRunning || runMutation.isPending}
      onClick={handleRun}
    >
      {runMutation.isPending ? (
        <>
          <Loader className={"text-muted-foreground animate-spin"} />
          Running
        </>
      ) : (
        <>
          <Play className={"text-emerald-500"} />
          Run
        </>
      )}
    </Button>
  );
};
