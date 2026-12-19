import { useEffect, useMemo, useRef } from 'react'
import { $createParagraphNode, $getRoot, defineExtension } from 'lexical'
import type { LexicalEditor } from 'lexical'
import { ClipboardDOMImportExtension } from '@lexical/clipboard'
import {
  ClearEditorExtension,
  HorizontalRuleExtension,
  TabIndentationExtension,
} from '@lexical/extension'
import { HashtagExtension } from '@lexical/hashtag'
import { HistoryExtension } from '@lexical/history'
import { CheckListExtension, ListExtension } from '@lexical/list'
import {
  $convertFromMarkdownString,
  $convertToMarkdownString,
  CHECK_LIST,
  ELEMENT_TRANSFORMERS,
  MULTILINE_ELEMENT_TRANSFORMERS,
  TEXT_FORMAT_TRANSFORMERS,
  TEXT_MATCH_TRANSFORMERS,
  registerMarkdownShortcuts,
} from '@lexical/markdown'

import { CodeExtension } from '@lexical/code'
import { LinkExtension } from '@lexical/link'
import { ContentEditable } from '@lexical/react/LexicalContentEditable'

import { TableExtension } from '@lexical/table'
import type { Transformer } from '@lexical/markdown'
import { RichTextExtension } from '@lexical/rich-text'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer'

import { editorTheme } from '@/components/editor/theme'
import { DirectionProvider } from '@/components/ui/direction'
import { FormatStateExtension } from '@/components/editor/format-state'
import { Toolbar } from '#/components/editor/plugins/toolbar/toolbar-plugin'

import { TextFormatToolbarPlugin } from '#/components/editor/plugins/toolbar/text-format-toolbar-plugin'
import { ElementFormatToolbarPlugin } from '#/components/editor/plugins/toolbar/element-format-toolbar-plugin'
import { BlockFormatToolbarPlugin } from '#/components/editor/plugins/toolbar/block-format-toolbar-plugin'
import { BlockInsert } from '#/components/editor/plugins/block-insert/block-insert-plugin'

import { InsertCodeBlockPlugin } from '#/components/editor/plugins/block-insert/insert-code-block-plugin'
import { InsertColumnsPlugin } from '#/components/editor/plugins/block-insert/insert-columns-plugin'
import { InsertHorizontalRulePlugin } from '#/components/editor/plugins/block-insert/insert-horizontal-rule-plugin'
import { InsertTablePlugin } from '#/components/editor/plugins/block-insert/insert-table-plugin'

const EDITOR_TRANSFORMERS: Transformer[] = [
  CHECK_LIST,
  ...ELEMENT_TRANSFORMERS,
  ...MULTILINE_ELEMENT_TRANSFORMERS,
  ...TEXT_FORMAT_TRANSFORMERS,
  ...TEXT_MATCH_TRANSFORMERS,
]

type MarkdownSyncProps = {
  value: string
  onChange: (markdown: string) => void
}

function MarkdownSyncPlugin({ value, onChange }: MarkdownSyncProps) {
  const [editor] = useLexicalComposerContext()
  const lastEmittedRef = useRef<string>(value)
  const isHydratingRef = useRef(false)

  useEffect(() => {
    if (value === lastEmittedRef.current) return
    isHydratingRef.current = true
    editor.update(() => {
      const root = $getRoot()
      root.clear()
      if (value.trim()) {
        $convertFromMarkdownString(value, EDITOR_TRANSFORMERS)
      } else {
        root.append($createParagraphNode())
      }
    })
    lastEmittedRef.current = value
    queueMicrotask(() => {
      isHydratingRef.current = false
    })
  }, [editor, value])

  useEffect(() => {
    return editor.registerUpdateListener(
      ({ editorState, dirtyElements, dirtyLeaves }) => {
        if (isHydratingRef.current) return
        if (dirtyElements.size === 0 && dirtyLeaves.size === 0) return

        editorState.read(() => {
          const markdown = $convertToMarkdownString(EDITOR_TRANSFORMERS)
          if (markdown !== lastEmittedRef.current) {
            lastEmittedRef.current = markdown
            onChange(markdown)
          }
        })
      },
    )
  }, [editor, onChange])

  return null
}

export type EditorXProps = {
  value: string
  onChange: (markdown: string) => void
  initialMarkdown?: string
}

export function EditorX({ value, onChange, initialMarkdown }: EditorXProps) {
  const seedRef = useRef(initialMarkdown ?? value)

  const app = useMemo(
    () =>
      defineExtension({
        name: '@lms/editor-x',
        namespace: 'lms-editor-x',
        dependencies: [
          RichTextExtension,
          FormatStateExtension,
          HistoryExtension,
          TabIndentationExtension,
          ListExtension,
          LinkExtension,
          CheckListExtension,
          HashtagExtension,
          TableExtension,
          HorizontalRuleExtension,
          ClearEditorExtension,
          ClipboardDOMImportExtension,
          CodeExtension,
        ],
        $initialEditorState: () => {
          const seed = seedRef.current
          if (seed.trim()) {
            $convertFromMarkdownString(seed, EDITOR_TRANSFORMERS)
          } else {
            $getRoot().append($createParagraphNode())
          }
        },
        register: (editor: LexicalEditor) =>
          registerMarkdownShortcuts(editor, EDITOR_TRANSFORMERS),
        theme: editorTheme,
      }),
    [],
  )

  return (
    <LexicalExtensionComposer extension={app} contentEditable={null}>
      <DirectionProvider direction="ltr">
        <div
          dir="ltr"
          className="relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-lg border border-input dark:bg-input/30"
        >
          <Toolbar>
            <BlockFormatToolbarPlugin />
            <TextFormatToolbarPlugin formats="all" />
            <ElementFormatToolbarPlugin />
            <BlockInsert>
              <InsertCodeBlockPlugin />
              <InsertHorizontalRulePlugin />
              <InsertTablePlugin />
            </BlockInsert>
          </Toolbar>

          <div className="relative min-h-0 flex-1 overflow-y-auto">
            <ContentEditable
              className="min-h-full w-full p-4 outline-none"
              aria-placeholder="Start writing..."
              placeholder={
                <div className="pointer-events-none absolute left-4 top-4 text-muted-foreground">
                  Start writing...
                </div>
              }
            />
          </div>

          <MarkdownSyncPlugin value={value} onChange={onChange} />
        </div>
      </DirectionProvider>
    </LexicalExtensionComposer>
  )
}
