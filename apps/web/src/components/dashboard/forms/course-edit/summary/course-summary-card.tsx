import { Card, CardContent } from '#/components/ui/card.tsx'
import { CourseEditorFormValues, withForm } from '../form'

export const CourseSummaryCard = withForm({
  defaultValues: {} as CourseEditorFormValues,

  render: function Render({ form }) {
    return (
      <Card>
        <CardContent className="space-y-4">
          <form.AppField
            name="summary"
            children={(field) => (
              <field.TextArea
                label="Course Summary"
                placeholder="Enter course summary details, this will be shown in the course overview."
              />
            )}
          />
        </CardContent>
      </Card>
    )
  },
})
