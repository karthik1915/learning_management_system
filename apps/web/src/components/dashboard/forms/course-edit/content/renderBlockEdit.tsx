import { useEffect, useState } from 'react'
import { Button } from '#/components/ui/button.tsx'
import { Field, FieldLabel } from '#/components/ui/field.tsx'
import { Input } from '#/components/ui/input.tsx'
import { CourseLessonBlockDetail, ResourceProvider } from '@lms/types/courses'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'
import { Textarea } from '#/components/ui/textarea.tsx'
import { Badge } from '#/components/ui/badge.tsx'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select.tsx'

export type UpdateLessonBlockPatch = Partial<{
  title: string | null
  bodyMarkdown: string | null
  resourceProvider: ResourceProvider | null
  resourceUrl: string | null
  resourceName: string | null
  mimeType: string | null
  sizeBytes: number | null
  durationSeconds: number | null
  config: Record<string, unknown>
  isRequired: boolean
}>

type RenderBlockEditProps = {
  block: CourseLessonBlockDetail
  onSave: (
    blockId: string,
    patch: UpdateLessonBlockPatch,
  ) => void | Promise<void>
  isSaving?: boolean
}

export function RenderBlockEdit({
  block,
  onSave,
  isSaving = false,
}: RenderBlockEditProps) {
  const [title, setTitle] = useState(block.title ?? '')
  const [isRequired, setIsRequired] = useState(block.isRequired)
  const [bodyMarkdown, setBodyMarkdown] = useState(block.bodyMarkdown ?? '')
  const [resourceProvider, setResourceProvider] = useState<
    ResourceProvider | ''
  >(block.resourceProvider ?? '')
  const [resourceUrl, setResourceUrl] = useState(block.resourceUrl ?? '')
  const [resourceName, setResourceName] = useState(block.resourceName ?? '')
  const [mimeType, setMimeType] = useState(block.mimeType ?? '')
  const [durationSeconds, setDurationSeconds] = useState(
    block.durationSeconds != null ? String(block.durationSeconds) : '',
  )

  useEffect(() => {
    setTitle(block.title ?? '')
    setIsRequired(block.isRequired)
    setBodyMarkdown(block.bodyMarkdown ?? '')
    setResourceProvider(block.resourceProvider ?? '')
    setResourceUrl(block.resourceUrl ?? '')
    setResourceName(block.resourceName ?? '')
    setMimeType(block.mimeType ?? '')
    setDurationSeconds(
      block.durationSeconds != null ? String(block.durationSeconds) : '',
    )
  }, [block])

  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    const basePatch: UpdateLessonBlockPatch = {
      title: title.trim() || null,
      isRequired,
    }

    switch (block.blockType) {
      case 'TEXT': {
        console.log(block)
        await onSave(block.id, {
          ...basePatch,
          bodyMarkdown,
        })
        break
      }

      case 'VIDEO': {
        const parsedDuration =
          durationSeconds.trim() === '' ? null : Number(durationSeconds)
        await onSave(block.id, {
          ...basePatch,
          resourceProvider: resourceProvider || null,
          resourceUrl: resourceUrl.trim(),
          durationSeconds:
            parsedDuration !== null && !Number.isNaN(parsedDuration)
              ? parsedDuration
              : null,
        })
        break
      }

      case 'DOCUMENT': {
        await onSave(block.id, {
          ...basePatch,
          resourceProvider: resourceProvider || 'UPLOAD',
          resourceUrl: resourceUrl.trim(),
          resourceName: resourceName.trim() || null,
          mimeType: mimeType.trim() || null,
          bodyMarkdown: bodyMarkdown.trim() || null,
        })
        break
      }

      case 'LINK': {
        await onSave(block.id, {
          ...basePatch,
          resourceProvider: resourceProvider || 'EXTERNAL',
          resourceUrl: resourceUrl.trim(),
          bodyMarkdown: bodyMarkdown.trim() || null,
        })
        break
      }

      default: {
        await onSave(block.id, basePatch)
      }
    }
  }

  return (
    <Card className="mb-4">
      <form onSubmit={handleSubmit} className="space-y-4">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle>
            <Badge>{block.blockType}</Badge>
          </CardTitle>
        </CardHeader>

        <CardContent>
          <Field>
            <FieldLabel htmlFor={`block-title-${block.id}`}>
              Block Title
            </FieldLabel>
            <Input
              id={`block-title-${block.id}`}
              value={title}
              className="mb-2"
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Optional section heading"
            />
          </Field>

          {block.blockType === 'TEXT' && (
            <Field>
              <FieldLabel htmlFor={`block-markdown-${block.id}`}>
                Content (Markdown)
              </FieldLabel>
              <Textarea
                id={`block-markdown-${block.id}`}
                required
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                placeholder="Write lesson content in Markdown..."
                className="mb-2"
              />
            </Field>
          )}

          {block.blockType === 'VIDEO' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 mb-2">
                <Field>
                  <FieldLabel htmlFor={`block-provider-${block.id}`}>
                    Video Provider
                  </FieldLabel>
                  <Select
                    id={`block-provider-${block.id}`}
                    value={resourceProvider}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="YOUTUBE">YouTube</SelectItem>
                      <SelectItem value="VIMEO">Vimeo</SelectItem>
                      <SelectItem value="UPLOAD">Upload</SelectItem>
                      <SelectItem value="EXTERNAL">External</SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel htmlFor={`block-duration-${block.id}`}>
                    Duration (seconds)
                  </FieldLabel>
                  <Input
                    id={`block-duration-${block.id}`}
                    type="number"
                    min={0}
                    value={durationSeconds}
                    onChange={(e) => setDurationSeconds(e.target.value)}
                    placeholder="e.g. 420"
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor={`block-url-${block.id}`}>
                  Video URL
                </FieldLabel>
                <Input
                  id={`block-url-${block.id}`}
                  type="url"
                  required
                  className="mb-2"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>
            </>
          )}

          {block.blockType === 'DOCUMENT' && (
            <>
              <Field>
                <FieldLabel htmlFor={`block-url-${block.id}`}>
                  Document URL
                </FieldLabel>
                <Input
                  id={`block-url-${block.id}`}
                  type="url"
                  required
                  className="mb-2"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field>
                  <FieldLabel htmlFor={`block-filename-${block.id}`}>
                    File Name
                  </FieldLabel>
                  <Input
                    id={`block-filename-${block.id}`}
                    value={resourceName}
                    className="mb-2"
                    onChange={(e) => setResourceName(e.target.value)}
                    placeholder="e.g. architecture-guide.pdf"
                  />
                </Field>

                <Field>
                  <FieldLabel htmlFor={`block-mime-${block.id}`}>
                    MIME Type
                  </FieldLabel>
                  <Input
                    id={`block-mime-${block.id}`}
                    value={mimeType}
                    onChange={(e) => setMimeType(e.target.value)}
                    placeholder="e.g. application/pdf"
                  />
                </Field>
              </div>

              <Field>
                <FieldLabel htmlFor={`block-caption-${block.id}`}>
                  Caption (optional)
                </FieldLabel>
                <Textarea
                  id={`block-caption-${block.id}`}
                  value={bodyMarkdown}
                  onChange={(e) => setBodyMarkdown(e.target.value)}
                  placeholder="Optional description or instructions for this file..."
                  className="mb-2"
                />
              </Field>
            </>
          )}

          {block.blockType === 'LINK' && (
            <>
              <Field>
                <FieldLabel htmlFor={`block-url-${block.id}`}>
                  Destination URL
                </FieldLabel>
                <Input
                  id={`block-url-${block.id}`}
                  type="url"
                  required
                  className="mb-2"
                  value={resourceUrl}
                  onChange={(e) => setResourceUrl(e.target.value)}
                  placeholder="https://..."
                />
              </Field>

              <Field>
                <FieldLabel htmlFor={`block-note-${block.id}`}>
                  Note (optional)
                </FieldLabel>
                <Textarea
                  id={`block-note-${block.id}`}
                  value={bodyMarkdown}
                  className="mb-2"
                  onChange={(e) => setBodyMarkdown(e.target.value)}
                  placeholder="Optional context for learners..."
                />
              </Field>
            </>
          )}

          {(block.blockType === 'CODING' || block.blockType === 'QUIZ') && (
            <div className="rounded-md border border-dashed p-3 text-xs text-muted-foreground">
              {block.blockType} blocks reference external records (
              {block.refId ?? 'unlinked'}) and are not editable here yet.
            </div>
          )}

          <div className="flex justify-end gap-2 mt-2">
            <Button variant={'outline'}>Reset Block</Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Block'}
            </Button>
          </div>
        </CardContent>
      </form>
    </Card>
  )
}
