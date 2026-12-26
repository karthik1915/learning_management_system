import type { FilterDefinition } from "../data-table-filters";

export const membersFilters: FilterDefinition[] = [
  {
    id: "role",
    label: "Role",
    defaultValue: "",
    options: [
      { label: "All roles", value: "" },
      { label: "Admin", value: "ADMIN" },
      { label: "Instructor", value: "INSTRUCTOR" },
      { label: "Student", value: "STUDENT" },
    ],
  },
  {
    id: "status",
    label: "Status",
    defaultValue: "ACTIVE",
    options: [
      { label: "All statuses", value: "" },
      { label: "Active", value: "ACTIVE" },
      { label: "Inactive", value: "INACTIVE" },
    ],
  },
];
