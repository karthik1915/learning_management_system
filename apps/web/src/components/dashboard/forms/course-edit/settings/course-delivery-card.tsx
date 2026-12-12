import { Button } from '#/components/ui/button.tsx'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '#/components/ui/card.tsx'

export const CourseDeliveryCard = () => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Course Delivery Settings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid w-full grid-cols-2 grid-rows-2 gap-2">
          <Button onClick={() => {}} variant={'outline'}>
            Reset
          </Button>
          <Button variant={'secondary'}>Save Draft</Button>
          <Button onClick={() => {}} className={'col-span-2'}>
            Publish
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
