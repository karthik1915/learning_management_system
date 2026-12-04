import { Button } from '#/components/ui/button.tsx'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'
import { CourseEditorFormValues, withForm } from '../form'

export const CourseDeliveryCard = withForm({
  defaultValues: {} as CourseEditorFormValues,

  render: function Render({ form }) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Course Delivery Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form.AppField
            name="isSequentialUnlock"
            children={(field) => (
              <field.CheckBox label="Is Sequential Unlock" />
            )}
          />

          <div className="grid w-full grid-cols-2 grid-rows-2 gap-2">
            <Button onClick={() => form.reset()} variant={'outline'}>
              Reset
            </Button>
            <Button variant={'secondary'}>Save Draft</Button>
            <Button onClick={form.handleSubmit} className={'col-span-2'}>
              Publish
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  },
})
