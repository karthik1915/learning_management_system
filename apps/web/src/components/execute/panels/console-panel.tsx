import { useState } from "react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useExecuteSelector } from "#/context/execute.tsx";

import { RunButton } from "../run-button";
import { SubmitButton } from "../submit-button";

export function ConsolePanel() {
  const [activeTab, setActiveTab] = useState<"output" | "testcases">(
    "testcases",
  );

  const consoleOutput = useExecuteSelector((s) => s.consoleOutput);
  const isRunning = useExecuteSelector((s) => s.isRunning);
  const examples = useExecuteSelector((s) => s.problem.examples ?? []);

  return (
    <Tabs
      value={activeTab}
      onValueChange={(v) => setActiveTab(v as "output" | "testcases")}
      className="flex h-full flex-col gap-0"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-border px-2 py-1">
        <TabsList>
          <TabsTrigger value="output">Output</TabsTrigger>
          <TabsTrigger value="testcases">Testcases</TabsTrigger>
        </TabsList>

        <div
          className="flex items-center gap-2"
          onClick={() => setActiveTab("output")}
        >
          <RunButton />
          <SubmitButton />
        </div>
      </div>

      <TabsContent value="output" className="min-h-0 flex-1 overflow-auto p-3">
        {isRunning && consoleOutput.length === 0 ? (
          <p className="font-mono text-xs text-muted-foreground">Running...</p>
        ) : consoleOutput.length === 0 ? (
          <p className="text-muted-foreground">
            Run or submit code to see output.
          </p>
        ) : (
          <pre className="whitespace-pre-wrap font-mono leading-relaxed">
            {consoleOutput.join("\n")}
          </pre>
        )}
      </TabsContent>

      <TabsContent
        value="testcases"
        className="min-h-0 flex-1 overflow-auto p-3"
      >
        {examples.length === 0 ? (
          <p className="text-muted-foreground">
            No sample testcases for this item.
          </p>
        ) : (
          <div className="space-y-3">
            {examples.map((ex, idx) => (
              <div
                key={ex.id}
                className="rounded-md border border-border p-2.5 text-xs"
              >
                <div className="mb-1.5 font-medium">Case {idx + 1}</div>
                <div className="space-y-1.5 font-mono">
                  <div>
                    <span className="text-muted-foreground">Input: </span>
                    <pre className="mt-0.5 whitespace-pre-wrap rounded bg-muted p-1.5">
                      {ex.input}
                    </pre>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Expected: </span>
                    <pre className="mt-0.5 whitespace-pre-wrap rounded bg-muted p-1.5">
                      {ex.output}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}
