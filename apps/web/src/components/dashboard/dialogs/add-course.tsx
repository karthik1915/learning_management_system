import { useState } from 'react'

import { useNavigate } from '@tanstack/react-router'
import { Input } from '#/components/ui/input.tsx'
import { Button } from '#/components/ui/button.tsx'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/components/ui/dialog.tsx'
import { Field, FieldLabel } from '#/components/ui/field.tsx'

import { courseKeys, courseMutations } from '#/queries/courses.ts'
import { useMutation, useQueryClient } from '@tanstack/react-query'

export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export type CourseDeliveryMode = 'SELF_PACED' | 'INSTRUCTOR_LED'

export type CreateCourseValues = {
  title: string
  slug: string
  level?: CourseLevel
  deliveryMode: CourseDeliveryMode
}

const selectClass =
  'h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none transition-colors focus-visible:border-ring'

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function AddCourse() {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [slugTouched, setSlugTouched] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const resetForm = () => {
    setTitle('')
    setSlug('')
    setSlugTouched(false)
    setFormError(null)
  }

  const createDraftMutation = useMutation({
    ...courseMutations.createDraft(),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: courseKeys.lists() })
      setOpen(false)
      resetForm()
      await navigate({
        to: '/app/courses/$courseId/edit',
        params: { courseId: created.id },
      })
    },
    onError: (err: Error) => {
      setFormError(err.message)
    },
  })

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!title.trim() || !slug.trim() || createDraftMutation.isPending) return

    setFormError(null)
    createDraftMutation.mutate({
      title: title.trim(),
      slug: slug.trim(),
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) resetForm()
      }}
    >
      <DialogTrigger render={<Button>Add Course</Button>} />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Course</DialogTitle>
          <DialogDescription>
            Start with the core details to create a draft course, then jump
            straight into the editor.
          </DialogDescription>
        </DialogHeader>

        <form
          id="create-course-form"
          onSubmit={handleSubmit}
          className="space-y-4 py-2"
        >
          <Field>
            <FieldLabel htmlFor="course-title">Course Title</FieldLabel>
            <Input
              id="course-title"
              name="title"
              required
              minLength={2}
              value={title}
              onChange={(e) => {
                const next = e.target.value
                setTitle(next)
                if (!slugTouched) setSlug(toSlug(next))
              }}
              placeholder="e.g. Essentials of UX Design"
              autoFocus
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="course-slug">URL Slug</FieldLabel>
            <Input
              id="course-slug"
              name="slug"
              required
              pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true)
                setSlug(toSlug(e.target.value))
              }}
              placeholder="essentials-of-ux-design"
              className="font-mono text-xs"
            />
          </Field>

          {formError && (
            <p className="text-sm text-destructive" role="alert">
              {formError}
            </p>
          )}
        </form>

        <DialogFooter className="border-t border-border pt-4">
          <DialogClose render={<Button variant="outline">Cancel</Button>} />
          <Button
            type="submit"
            form="create-course-form"
            disabled={
              createDraftMutation.isPending ||
              title.trim().length < 2 ||
              !slug.trim()
            }
          >
            {createDraftMutation.isPending ? 'Creating...' : 'Create & Edit'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AddCourse
