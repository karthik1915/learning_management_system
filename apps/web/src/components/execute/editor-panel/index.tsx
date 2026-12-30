import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select";
import { FALLBACK_LANGUAGES, type ExecLanguage } from "@/lib/execute/languages";
import {
  executeActions,
  useExecuteSelector,
  useExecuteStore,
} from "#/context/execute.tsx";

import { CodeEditor } from "./code-editor";
import { LanguageSelect } from "./language-select";

const FONT_SIZES = {
  small: 16,
  medium: 18,
  large: 22,
} as const;

type FontSizeKey = keyof typeof FONT_SIZES;

function getDefaultCodeForLanguage(
  language: ExecLanguage,
  problemStarterCode?: string,
): string {
  return problemStarterCode ?? language.starterCode ?? "";
}

export function EditorPanel({
  languages = FALLBACK_LANGUAGES,
}: {
  languages?: readonly ExecLanguage[];
}) {
  const store = useExecuteStore();
  const problem = useExecuteSelector((s) => s.problem);
  const isRunning = useExecuteSelector((s) => s.isRunning);

  const initialLang =
    languages.find((l) => l.id === problem.language)?.id ?? languages[0].id;

  const [languageId, setLanguageId] = useState(initialLang);
  // One draft per language so switching never wipes the user's code
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [fontSize, setFontSize] = useState<FontSizeKey>("medium");

  const language = languages.find((l) => l.id === languageId) ?? languages[0];
  const defaultCode = getDefaultCodeForLanguage(language, problem.starterCode);
  const activeCode = drafts[language.id] ?? defaultCode;

  // Keep store.code aligned whenever active language or problem starter code changes
  useEffect(() => {
    executeActions.setCode(store, activeCode);
  }, [activeCode, store]);

  const handleCodeChange = (nextCode: string) => {
    setDrafts((prev) => ({ ...prev, [language.id]: nextCode }));
    executeActions.setCode(store, nextCode);
  };

  const handleLanguageChange = (nextLangId: string) => {
    // Save current buffer before switching language
    setDrafts((prev) => ({ ...prev, [language.id]: activeCode }));
    setLanguageId(nextLangId);
  };

  const handleReset = () => {
    setDrafts((prev) => {
      const { [language.id]: _removed, ...rest } = prev;
      return rest;
    });
    executeActions.setCode(store, defaultCode);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center justify-between border-b px-3">
        {/* Left: language + font size */}
        <div className="flex items-center gap-2">
          <LanguageSelect
            languages={languages}
            value={language.id}
            onChange={handleLanguageChange}
          />
          <NativeSelect
            size="sm"
            className="w-28"
            value={fontSize}
            onChange={(e) => setFontSize(e.target.value as FontSizeKey)}
            aria-label="Font size"
          >
            <NativeSelectOption value="small">Small</NativeSelectOption>
            <NativeSelectOption value="medium">Medium</NativeSelectOption>
            <NativeSelectOption value="large">Large</NativeSelectOption>
          </NativeSelect>
        </div>

        {/* Right: reset */}
        <Button
          variant="ghost"
          size="sm"
          disabled={isRunning}
          onClick={handleReset}
        >
          Reset
        </Button>
      </div>

      <div className="min-h-0 flex-1">
        <CodeEditor
          language={language.monaco}
          value={activeCode}
          fontSize={FONT_SIZES[fontSize]}
          onChange={handleCodeChange}
        />
      </div>
    </div>
  );
}
