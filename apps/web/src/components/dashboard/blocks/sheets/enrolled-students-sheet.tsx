import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Trash2, UserPlus } from "lucide-react";

import { rightSheetActions } from "#/context/right-sheet.tsx";
import { courseQueries } from "#/queries/courses.ts";
import { memberMutations, memberQueries } from "#/queries/members.ts";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "#/components/ui/avatar.tsx";
import { Badge } from "#/components/ui/badge.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "#/components/ui/combobox.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table.tsx";
import { StatusBadge } from "#/components/ui/status-badge";

type StudentOption = {
  id: string;
  displayName: string | null;
  email: string;
  admissionNo?: string | null;
  avatarUrl?: string | null;
};

function getInitials(displayName: string | null | undefined, fallback: string) {
  const source = displayName?.trim() || fallback.trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function openEnrolledStudentsSheet({
  courseId,
  courseTitle,
}: {
  courseId: string;
  courseTitle: string;
}) {
  rightSheetActions.open({
    title: "Enrolled Students",
    description: courseTitle,
    size: "lg",
    body: (
      <EnrolledStudentsSheet courseId={courseId} courseTitle={courseTitle} />
    ),
  });
}

export function EnrolledStudentsSheet({
  courseId,
  courseTitle: _courseTitle,
}: {
  courseId: string;
  courseTitle: string;
}) {
  const navigate = useNavigate();
  const [selectedStudent, setSelectedStudent] = useState<StudentOption | null>(
    null,
  );

  const { data, isPending, isError, refetch } = useQuery(
    courseQueries.enrollments(courseId),
  );

  const { data: membersData, isPending: isLoadingStudents } = useQuery(
    memberQueries.list({ role: "STUDENT" }),
  );

  const queryClient = useQueryClient();
  const enrollMutation = useMutation(
    memberMutations.enrollInCourse(queryClient),
  );

  const rows = data?.data ?? [];
  const total = data?.meta.total ?? rows.length;

  const enrolledMembershipIds = new Set(rows.map((r) => r.membershipId));
  const availableStudents: StudentOption[] = (membersData?.data ?? [])
    .filter((member) => !enrolledMembershipIds.has(member.id))
    .map((member) => ({
      id: member.id,
      displayName: member.displayName ?? member.name ?? null,
      email: member.email,
      admissionNo: member.admissionNo,
      avatarUrl: member.avatarUrl,
    }));

  const handleRowClick = (membershipId: string) => {
    rightSheetActions.setOpen(false);
    void navigate({ to: `/app/members/${membershipId}` });
  };

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Top bar: Base UI Combobox for available students + Enroll trigger */}
      <div className="flex shrink-0 items-center gap-2">
        <div className="flex-1">
          <Combobox<StudentOption>
            items={availableStudents}
            value={selectedStudent}
            onValueChange={setSelectedStudent}
            itemToStringLabel={(student) =>
              student.displayName?.trim() || student.email
            }
            disabled={isLoadingStudents}
          >
            <ComboboxInput placeholder="Search student to enroll..." />
            <ComboboxContent>
              <ComboboxEmpty>
                {isLoadingStudents
                  ? "Loading students..."
                  : "No available students found."}
              </ComboboxEmpty>
              <ComboboxList>
                {(student) => {
                  const label = student.displayName?.trim() || student.email;
                  return (
                    <ComboboxItem key={student.id} value={student}>
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar className="size-6">
                          {student.avatarUrl ? (
                            <AvatarImage src={student.avatarUrl} alt={label} />
                          ) : null}
                          <AvatarFallback className="text-[10px]">
                            {getInitials(student.displayName, student.email)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {label}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {student.email}
                            {student.admissionNo
                              ? ` · ${student.admissionNo}`
                              : ""}
                          </p>
                        </div>
                      </div>
                    </ComboboxItem>
                  );
                }}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
        </div>

        <Button
          type="button"
          disabled={!selectedStudent}
          className="shrink-0 gap-1.5"
          onClick={() => {
            if (!selectedStudent) return;
            enrollMutation.mutate({
              courseId,
              membershipId: selectedStudent.id,
            });
          }}
        >
          <UserPlus className="size-4" />
          Enroll
        </Button>
      </div>

      {/* Scrollable Table */}
      <div className="relative min-h-0 flex-1 overflow-auto rounded-md border border-border">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow>
              <TableHead>Admission No</TableHead>
              <TableHead>Student</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead className="w-18 text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isPending ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  Loading enrolled students...
                </TableCell>
              </TableRow>
            ) : isError ? (
              <TableRow>
                <TableCell colSpan={5} className="py-8 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-sm text-destructive">
                      Failed to load enrolled students.
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => void refetch()}
                    >
                      Retry
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-8 text-center text-sm text-muted-foreground"
                >
                  No students enrolled in this course yet.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((student) => {
                const label = student.displayName?.trim() || student.email;

                return (
                  <TableRow
                    key={student.enrollmentId}
                    onClick={() => handleRowClick(student.membershipId)}
                    className="cursor-pointer"
                  >
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {student.admissionNo || "—"}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          {student.avatarUrl ? (
                            <AvatarImage src={student.avatarUrl} alt={label} />
                          ) : null}
                          <AvatarFallback>
                            {getInitials(student.displayName, student.email)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {label}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {student.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <StatusBadge status={student.status.toLowerCase()} />
                    </TableCell>

                    <TableCell className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {student.progressPercent ?? 0}%
                      </span>
                      {typeof student.completedLessons === "number" &&
                      typeof student.totalLessons === "number"
                        ? ` (${student.completedLessons}/${student.totalLessons})`
                        : ""}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Remove ${label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer pinned to bottom */}
      <div className="mt-auto flex shrink-0 items-center justify-between border-t border-border pt-3 text-sm text-muted-foreground">
        <span>Total enrolled</span>
        <Badge variant="secondary" className="font-mono">
          {total}
        </Badge>
      </div>
    </div>
  );
}
