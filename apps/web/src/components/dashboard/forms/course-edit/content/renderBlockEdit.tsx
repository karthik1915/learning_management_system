import { useEffect, useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Pencil } from 'lucide-react'
import type {
  CourseLessonBlockDetail,
  LessonBlockType,
  ResourceProvider,
} from '@lms/types/courses'
import { clientFetch } from '@/lib/api.client'
import { courseKeys } from '#/queries/courses'
import { useRightSheet } from '#/context/right-sheet.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'
import { Checkbox } from '#/components/ui/checkbox.tsx'
import { Field, FieldLabel } from '#/components/ui/field.tsx'
import { Input } from '#/components/ui/input.tsx'
import { Label } from '#/components/ui/label.tsx'
import {
  NativeSelect,
  NativeSelectOption,
} from '#/components/ui/native-select.tsx'
import { Textarea } from '#/components/ui/textarea.tsx'
import { toast } from '#/components/ui/toast.tsx'
import { EditorX } from '#/components/dashboard/blocks/rich-text-editor'

export type UpdateLessonBlockPatch = Partial<{
  blockType: LessonBlockType
  title: string | null
  bodyMarkdown: string | null
  resourceProvider: ResourceProvider | null
  resourceUrl: string | null
  resourceName: string | null
  mimeType: string | null
  sizeBytes: number | null
  durationSeconds: number | null
  refId: string | null
  config: Record<string, unknown>
  isRequired: boolean
}>

type BlockFormDraft = {
  blockType: LessonBlockType
  title: string
  isRequired: boolean
  bodyMarkdown: string
  resourceProvider: ResourceProvider | ''
  resourceUrl: string
  resourceName: string
  mimeType: string
  durationSeconds: string
  refId: string
}

const BLOCK_TYPES: LessonBlockType[] = [
  'TEXT',
  'VIDEO',
  'DOCUMENT',
  'LINK',
  'CODING',
  'QUIZ',
]

function toDraft(block: CourseLessonBlockDetail): BlockFormDraft {
  return {
    blockType: block.blockType,
    title: block.title ?? '',
    isRequired: block.isRequired,
    bodyMarkdown: block.bodyMarkdown ?? '',
    resourceProvider: block.resourceProvider ?? '',
    resourceUrl: block.resourceUrl ?? '',
    resourceName: block.resourceName ?? '',
    mimeType: block.mimeType ?? '',
    durationSeconds:
      block.durationSeconds != null ? String(block.durationSeconds) : '',
    refId: block.refId ?? '',
  }
}

type BlockFieldsProps = {
  blockId: string
  draft: BlockFormDraft
  onChange: <T extends keyof BlockFormDraft>(
    field: T,
    value: BlockFormDraft[T],
  ) => void
}

function TextBlockFields({ blockId, draft, onChange }: BlockFieldsProps) {
  return (
    <Field className="flex min-h-0 flex-1 flex-col">
      <FieldLabel htmlFor={`block-markdown-${blockId}`}>
        Content (Markdown)
      </FieldLabel>
      {/* Swap this Textarea with your Rich Text / Markdown editor later */}
      <EditorX
        value={draft.bodyMarkdown}
        onChange={(markdown) => onChange('bodyMarkdown', markdown)}
      />
    </Field>
  )
}

function VideoBlockFields({ blockId, draft, onChange }: BlockFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`block-provider-${blockId}`}>
            Video Provider
          </FieldLabel>
          <NativeSelect
            id={`block-provider-${blockId}`}
            value={draft.resourceProvider}
            onChange={(e) =>
              onChange(
                'resourceProvider',
                e.target.value as ResourceProvider | '',
              )
            }
          >
            <NativeSelectOption value="">Select provider</NativeSelectOption>
            <NativeSelectOption value="YOUTUBE">YouTube</NativeSelectOption>
            <NativeSelectOption value="VIMEO">Vimeo</NativeSelectOption>
            <NativeSelectOption value="UPLOAD">Upload</NativeSelectOption>
            <NativeSelectOption value="EXTERNAL">External</NativeSelectOption>
          </NativeSelect>
        </Field>

        <Field>
          <FieldLabel htmlFor={`block-duration-${blockId}`}>
            Duration (seconds)
          </FieldLabel>
          <Input
            id={`block-duration-${blockId}`}
            type="number"
            min={0}
            value={draft.durationSeconds}
            onChange={(e) => onChange('durationSeconds', e.target.value)}
            placeholder="e.g. 420"
          />
        </Field>
      </div>

      <Field>
        <FieldLabel htmlFor={`block-url-${blockId}`}>Video URL</FieldLabel>
        <Input
          id={`block-url-${blockId}`}
          type="url"
          required
          value={draft.resourceUrl}
          onChange={(e) => onChange('resourceUrl', e.target.value)}
          placeholder="https://..."
        />
      </Field>
    </div>
  )
}

function DocumentBlockFields({ blockId, draft, onChange }: BlockFieldsProps) {
  return (
    <div className="space-y-4">
      <Field>
        <FieldLabel htmlFor={`block-url-${blockId}`}>Document URL</FieldLabel>
        <Input
          id={`block-url-${blockId}`}
          type="url"
          required
          value={draft.resourceUrl}
          onChange={(e) => onChange('resourceUrl', e.target.value)}
          placeholder="https://..."
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`block-filename-${blockId}`}>
            File Name
          </FieldLabel>
          <Input
            id={`block-filename-${blockId}`}
            value={draft.resourceName}
            onChange={(e) => onChange('resourceName', e.target.value)}
            placeholder="e.g. architecture-guide.pdf"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor={`block-mime-${blockId}`}>MIME Type</FieldLabel>
          <Input
            id={`block-mime-${blockId}`}
            value={draft.mimeType}
            onChange={(e) => onChange('mimeType', e.target.value)}
            placeholder="e.g. application/pdf"
          />
        </Field>
      </div>

      <Field>
        <FieldLabel htmlFor={`block-caption-${blockId}`}>
          Caption (optional)
        </FieldLabel>
        <Textarea
          id={`block-caption-${blockId}`}
          value={draft.bodyMarkdown}
          onChange={(e) => onChange('bodyMarkdown', e.target.value)}
          placeholder="Optional description or instructions for this file..."
        />
      </Field>
    </div>
  )
}

function LinkBlockFields({ blockId, draft, onChange }: BlockFieldsProps) {
  return (
    <div className="space-y-4">
      <Field>
        <FieldLabel htmlFor={`block-url-${blockId}`}>
          Destination URL
        </FieldLabel>
        <Input
          id={`block-url-${blockId}`}
          type="url"
          required
          value={draft.resourceUrl}
          onChange={(e) => onChange('resourceUrl', e.target.value)}
          placeholder="https://..."
        />
      </Field>

      <Field>
        <FieldLabel htmlFor={`block-note-${blockId}`}>
          Note (optional)
        </FieldLabel>
        <Textarea
          id={`block-note-${blockId}`}
          value={draft.bodyMarkdown}
          onChange={(e) => onChange('bodyMarkdown', e.target.value)}
          placeholder="Optional context for learners..."
        />
      </Field>
    </div>
  )
}

function ReferenceBlockFields({ blockId, draft, onChange }: BlockFieldsProps) {
  return (
    <div className="space-y-3">
      <Field>
        <FieldLabel htmlFor={`block-ref-${blockId}`}>
          {draft.blockType === 'CODING' ? 'Problem Reference ID' : 'Quiz ID'}
        </FieldLabel>
        <Input
          id={`block-ref-${blockId}`}
          value={draft.refId}
          onChange={(e) => onChange('refId', e.target.value)}
          placeholder="Enter linked record ID"
        />
      </Field>

      <Card className="border-dashed">
        <CardContent className="pt-4 text-xs text-muted-foreground">
          {draft.blockType} blocks reference external records (
          {draft.refId || 'unlinked'}).
        </CardContent>
      </Card>
    </div>
  )
}

function BlockFieldsByType({ blockId, draft, onChange }: BlockFieldsProps) {
  switch (draft.blockType) {
    case 'TEXT':
      return (
        <TextBlockFields blockId={blockId} draft={draft} onChange={onChange} />
      )
    case 'VIDEO':
      return (
        <VideoBlockFields blockId={blockId} draft={draft} onChange={onChange} />
      )
    case 'DOCUMENT':
      return (
        <DocumentBlockFields
          blockId={blockId}
          draft={draft}
          onChange={onChange}
        />
      )
    case 'LINK':
      return (
        <LinkBlockFields blockId={blockId} draft={draft} onChange={onChange} />
      )
    case 'CODING':
    case 'QUIZ':
      return (
        <ReferenceBlockFields
          blockId={blockId}
          draft={draft}
          onChange={onChange}
        />
      )
  }
}

type BlockSheetEditorProps = {
  courseId: string
  lessonId: string
  block: CourseLessonBlockDetail
  onSaved?: () => void
}

function BlockSheetEditor({
  courseId,
  lessonId,
  block,
  onSaved,
}: BlockSheetEditorProps) {
  const queryClient = useQueryClient()
  const { closeRightSheet } = useRightSheet()
  const [draft, setDraft] = useState<BlockFormDraft>(() => toDraft(block))

  useEffect(() => {
    setDraft(toDraft(block))
  }, [block])

  const updateBlockMutation = useMutation({
    mutationKey: [
      ...courseKeys.lesson(courseId, lessonId),
      'update-block',
      block.id,
    ],
    mutationFn: (patch: UpdateLessonBlockPatch) =>
      clientFetch<CourseLessonBlockDetail>(
        `/api/v1/courses/${courseId}/lessons/${lessonId}/blocks/${block.id}`,
        {
          method: 'PATCH',
          body: patch,
        },
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: courseKeys.lesson(courseId, lessonId),
      })
      toast.add({
        title: 'Block saved',
        description: `Updated ${draft.blockType.toLowerCase()} block.`,
        type: 'success',
      })
      onSaved?.()
      closeRightSheet()
    },
    onError: () => {
      toast.add({
        title: 'Failed to save block',
        description: 'Please check your inputs and try again.',
        type: 'error',
      })
    },
  })

  const setField = <T extends keyof BlockFormDraft>(
    field: T,
    value: BlockFormDraft[T],
  ) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
  }

  const buildPatch = (): UpdateLessonBlockPatch => {
    const base: UpdateLessonBlockPatch = {
      blockType: draft.blockType,
      title: draft.title.trim() || null,
      isRequired: draft.isRequired,
    }

    switch (draft.blockType) {
      case 'TEXT':
        return {
          ...base,
          bodyMarkdown: draft.bodyMarkdown,
          resourceProvider: null,
          resourceUrl: null,
          resourceName: null,
          mimeType: null,
          durationSeconds: null,
          refId: null,
        }

      case 'VIDEO': {
        const parsedDuration =
          draft.durationSeconds.trim() === ''
            ? null
            : Number(draft.durationSeconds)
        return {
          ...base,
          resourceProvider: draft.resourceProvider || null,
          resourceUrl: draft.resourceUrl.trim() || null,
          durationSeconds:
            parsedDuration !== null && !Number.isNaN(parsedDuration)
              ? parsedDuration
              : null,
          bodyMarkdown: null,
          refId: null,
        }
      }

      case 'DOCUMENT':
        return {
          ...base,
          resourceProvider: draft.resourceProvider || 'UPLOAD',
          resourceUrl: draft.resourceUrl.trim() || null,
          resourceName: draft.resourceName.trim() || null,
          mimeType: draft.mimeType.trim() || null,
          bodyMarkdown: draft.bodyMarkdown.trim() || null,
          refId: null,
        }

      case 'LINK':
        return {
          ...base,
          resourceProvider: draft.resourceProvider || 'EXTERNAL',
          resourceUrl: draft.resourceUrl.trim() || null,
          bodyMarkdown: draft.bodyMarkdown.trim() || null,
          refId: null,
        }

      case 'CODING':
      case 'QUIZ':
        return {
          ...base,
          refId: draft.refId.trim() || null,
        }
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    await updateBlockMutation.mutateAsync(buildPatch())
  }

  return (
    <form onSubmit={handleSubmit} className="flex h-full flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor={`block-title-${block.id}`}>
            Block Title
          </FieldLabel>
          <Input
            id={`block-title-${block.id}`}
            value={draft.title}
            onChange={(e) => setField('title', e.target.value)}
            placeholder="Optional section heading"
          />
        </Field>

        <Field>
          <FieldLabel htmlFor={`block-type-${block.id}`}>Type</FieldLabel>
          <NativeSelect
            id={`block-type-${block.id}`}
            value={draft.blockType}
            onChange={(e) =>
              setField('blockType', e.target.value as LessonBlockType)
            }
          >
            {BLOCK_TYPES.map((type) => (
              <NativeSelectOption key={type} value={type}>
                {type}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </Field>
      </div>

      <div className="flex min-h-0 flex-1 flex-col">
        <BlockFieldsByType
          blockId={block.id}
          draft={draft}
          onChange={setField}
        />
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <div className="flex items-center gap-2">
          <Checkbox
            id={`block-required-${block.id}`}
            checked={draft.isRequired}
            onCheckedChange={(checked) =>
              setField('isRequired', checked === true)
            }
          />
          <Label htmlFor={`block-required-${block.id}`}>
            Required for lesson completion
          </Label>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={updateBlockMutation.isPending}
            onClick={() => setDraft(toDraft(block))}
          >
            Reset
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={updateBlockMutation.isPending}
            onClick={closeRightSheet}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={updateBlockMutation.isPending}>
            {updateBlockMutation.isPending ? 'Saving...' : 'Save Block'}
          </Button>
        </div>
      </div>
    </form>
  )
}

function BlockPreviewContent({ block }: { block: CourseLessonBlockDetail }) {
  if (block.blockType === 'TEXT') {
    return block.bodyMarkdown?.trim() ? (
      <p className="line-clamp-4 whitespace-pre-wrap text-sm text-muted-foreground">
        {block.bodyMarkdown}
      </p>
    ) : (
      <p className="text-sm italic text-muted-foreground">
        No content yet. Click Edit to add markdown content.
      </p>
    )
  }

  if (
    block.blockType === 'VIDEO' ||
    block.blockType === 'DOCUMENT' ||
    block.blockType === 'LINK'
  ) {
    return (
      <p className="truncate text-sm text-muted-foreground">
        {block.resourceUrl || 'No resource URL configured yet.'}
      </p>
    )
  }

  return (
    <p className="text-sm text-muted-foreground">
      {block.blockType} reference: {block.refId || 'unlinked'}
    </p>
  )
}

type RenderBlockEditProps = {
  courseId: string
  lessonId: string
  block: CourseLessonBlockDetail
}

export function RenderBlockEdit({
  courseId,
  lessonId,
  block,
}: RenderBlockEditProps) {
  const { openRightSheet } = useRightSheet()

  const handleOpenEditor = () => {
    openRightSheet({
      title: `Edit ${block.blockType} Block`,
      description: block.title || 'Modify block content and save changes.',
      size: block.blockType === 'TEXT' ? 'xl' : 'lg',
      body: (
        <BlockSheetEditor
          courseId={courseId}
          lessonId={lessonId}
          block={block}
        />
      ),
    })
  }

  return (
    <Card className="mb-4">
      <CardHeader className="flex flex-row items-center justify-between gap-3 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Badge variant="secondary">{block.blockType}</Badge>
          <CardTitle className="truncate text-sm font-medium">
            {block.title || 'Untitled block'}
          </CardTitle>
          {block.isRequired && (
            <Badge variant="outline" className="text-xs">
              Required
            </Badge>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleOpenEditor}
        >
          <Pencil className="mr-1.5 size-3.5" />
          Edit
        </Button>
      </CardHeader>

      <CardContent className="pt-0 pb-4">
        <BlockPreviewContent block={block} />
      </CardContent>
    </Card>
  )
}

type LessonBlocksEditorProps = {
  courseId: string
  lesson: {
    id: string
    sortOrder: number
    title: string
    blocks: CourseLessonBlockDetail[]
  }
  onAddBlock?: () => void
}

export function LessonBlocksEditor({
  courseId,
  lesson,
  onAddBlock,
}: LessonBlocksEditorProps) {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-medium">
          {lesson.sortOrder} - {lesson.title}
        </h1>
        <Button type="button" onClick={onAddBlock}>
          Add Block
        </Button>
      </header>

      <ul className="space-y-3">
        {lesson.blocks.map((block) => (
          <li key={block.id}>
            <RenderBlockEdit
              courseId={courseId}
              lessonId={lesson.id}
              block={block}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
