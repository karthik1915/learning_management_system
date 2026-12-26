import { DataTable } from "..";
import { coursesColumn } from "./column";

import type { AdminCourseListItem } from "@lms/contracts";

export const CoursesTable = ({ data }: { data: AdminCourseListItem[] }) => {
  return <DataTable columns={coursesColumn} data={data} />;
};
