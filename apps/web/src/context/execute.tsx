import { createContext, useContext } from "react";
import { Store, useSelector } from "@tanstack/react-store";
useSelector;

export type ExecuteMode = "playground" | "course";

export type ExecuteStoreState = {
  mode: ExecuteMode;
  problem: ExecuteProblemData;
  code: string;
  consoleOutput: string[];
  isRunning: boolean;
};

export type ProblemExample = {
  id: string;
  input: string;
  output: string;
  explanation?: string;
};

export type ProblemSubmission = {
  id: string;
  status: "ACCEPTED" | "WRONG_ANSWER" | "RUNTIME_ERROR" | "TIME_LIMIT";
  language: string;
  runtimeMs?: number;
  submittedAt: string;
};

export type ExecuteProblemData = {
  title: string;
  difficulty?: "EASY" | "MEDIUM" | "HARD";
  description: string;
  starterCode: string;
  language: string;
  examples?: ProblemExample[];
  constraints?: string[];
  submissions?: ProblemSubmission[];
  meta?: {
    courseId?: string;
    lessonId?: string;
    moduleTitle?: string;
  };
};

export function createExecuteStore(initial: {
  mode: ExecuteMode;
  problem: ExecuteProblemData;
}) {
  return new Store<ExecuteStoreState>({
    mode: initial.mode,
    problem: initial.problem,
    code: initial.problem.starterCode,
    consoleOutput: [],
    isRunning: false,
  });
}

export type ExecuteStore = ReturnType<typeof createExecuteStore>;

// Helper actions scoped to a store instance
export const executeActions = {
  setCode(store: ExecuteStore, code: string) {
    store.setState((prev) => ({ ...prev, code }));
  },
  resetCode(store: ExecuteStore) {
    store.setState((prev) => ({
      ...prev,
      code: prev.problem.starterCode,
    }));
  },
  setProblem(store: ExecuteStore, problem: ExecuteProblemData) {
    store.setState((prev) => ({
      ...prev,
      problem,
      code: problem.starterCode,
    }));
  },
  setConsoleOutput(store: ExecuteStore, lines: string[]) {
    store.setState((prev) => ({ ...prev, consoleOutput: lines }));
  },
  appendConsoleOutput(store: ExecuteStore, line: string) {
    store.setState((prev) => ({
      ...prev,
      consoleOutput: [...prev.consoleOutput, line],
    }));
  },
  clearConsoleOutput(store: ExecuteStore) {
    store.setState((prev) => ({ ...prev, consoleOutput: [] }));
  },
  setIsRunning(store: ExecuteStore, isRunning: boolean) {
    store.setState((prev) => ({ ...prev, isRunning }));
  },
};

const ExecuteStoreContext = createContext<ExecuteStore | null>(null);

export function ExecuteStoreProvider({
  store,
  children,
}: {
  store: ExecuteStore;
  children: React.ReactNode;
}) {
  return (
    <ExecuteStoreContext.Provider value={store}>
      {children}
    </ExecuteStoreContext.Provider>
  );
}

export function useExecuteStore(): ExecuteStore {
  const store = useContext(ExecuteStoreContext);
  if (!store) {
    throw new Error(
      "useExecuteStore must be used within an ExecuteStoreProvider",
    );
  }
  return store;
}

export function useExecuteSelector<T>(
  selector: (state: ExecuteStoreState) => T,
): T {
  const store = useExecuteStore();
  return useSelector(store, selector);
}
