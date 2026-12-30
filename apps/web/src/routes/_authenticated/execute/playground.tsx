import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";

import { EditorPanel } from "#/components/execute/editor-panel/index.tsx";
import { ConsolePanel } from "#/components/execute/panels/console-panel.tsx";
import { ProblemPanel } from "#/components/execute/panels/problem-panel.tsx";
import Topbar from "#/components/execute/topbar.tsx";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "#/components/ui/resizable.tsx";
import {
  createExecuteStore,
  ExecuteStoreProvider,
  type ExecuteProblemData,
} from "#/context/execute.tsx";

export const Route = createFileRoute("/_authenticated/execute/playground")({
  component: PlaygroundRouteComponent,
});

const PLAYGROUND_DATA: ExecuteProblemData = {
  title: "Playground",
  description: "Sandbox for testing code and inspecting output.",
  language: "typescript",
};

function PlaygroundRouteComponent() {
  const [store] = useState(() =>
    createExecuteStore({
      mode: "playground",
      problem: PLAYGROUND_DATA,
    }),
  );

  return (
    <ExecuteStoreProvider store={store}>
      <Topbar />
      <div className="min-h-0 flex-1">
        <ResizablePanelGroup orientation="horizontal" className="h-full">
          <ResizablePanel defaultSize="35%" minSize="20%" maxSize="50%">
            <ProblemPanel />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize="65%" minSize="40%">
            <ResizablePanelGroup orientation="vertical">
              <ResizablePanel defaultSize="65%" minSize="30%">
                <EditorPanel />
              </ResizablePanel>

              <ResizableHandle withHandle />

              <ResizablePanel defaultSize="35%" minSize="10%" maxSize="60%">
                <ConsolePanel />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </ExecuteStoreProvider>
  );
}
