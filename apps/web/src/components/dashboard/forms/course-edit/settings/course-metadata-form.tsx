import { Button } from "#/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "#/components/ui/card.tsx";
import { Field } from "#/components/ui/field.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Label } from "#/components/ui/label.tsx";

import { courseQueries } from "#/queries/courses.ts";
import { Upload } from "@keyline-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "@tanstack/react-router";

export const CourseMetaDataCard = () => {
  const { courseId } = useParams({
    from: "/_authenticated/app/courses/_/$courseId/edit",
  });

  // Fetch the course details using the courseId
  const { data, status } = useQuery(courseQueries.detail(courseId));

  if (status === "pending") return <div>Loading</div>;
  if (status === "error") return <div>Error</div>;

  const { thumbnailUrl, title } = data.course;

  return (
    <Card className="p-0">
      <img className="w-full" src={thumbnailUrl || ""} alt={title} />
      <CardHeader>
        <CardTitle>Course MetaData</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Field>
          <Label className="ml-1">Thumbnail URL</Label>
          <div className="flex items-center space-x-2">
            <Input
              placeholder="thumbnail URL"
              defaultValue={thumbnailUrl || ""}
            />
            <Button variant={"secondary"}>
              <Upload />
              Upload
            </Button>
          </div>
        </Field>
      </CardContent>
      <CardFooter className="flex items-center justify-end p-2">
        <Button>Save</Button>
      </CardFooter>
    </Card>
  );
};
