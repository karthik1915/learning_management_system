import { courseQueries } from '#/queries/courses.ts'

import { useQuery } from '@tanstack/react-query'
import { getRouteApi } from '@tanstack/react-router'
import { RenderBlockEdit, UpdateLessonBlockPatch } from './renderBlockEdit'
import { toast } from '#/components/ui/toast.tsx'
import { Button } from '#/components/ui/button.tsx'

function CourseLessonContent() {
  const routeApi = getRouteApi('/_authenticated/app/courses/_/$courseId/edit')
  const { courseId } = routeApi.useParams()
  const { lessonId } = routeApi.useSearch()

  const { data, status } = useQuery(courseQueries.lesson(courseId, lessonId!))

  if (status === 'pending') {
    return <div>Loading</div>
  }
  if (status === 'error') {
    return <div>error</div>
  }

  const lesson = data.lesson

  const onSave = (blockId: string, patch: UpdateLessonBlockPatch) => {
    toast.add({
      title: `Saved block ${blockId}`,
      description: JSON.stringify(patch, null, 2),
    })
  }

  return (
    <section>
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-xl ">
          {lesson.sortOrder} - {lesson.title}
        </h1>
        <div>
          <Button>Add Block</Button>
        </div>
      </header>

      <div>
        {lesson.blocks.map((block) => (
          <RenderBlockEdit key={block.id} block={block} onSave={onSave} />
        ))}
      </div>
    </section>
  )
}

export default CourseLessonContent
