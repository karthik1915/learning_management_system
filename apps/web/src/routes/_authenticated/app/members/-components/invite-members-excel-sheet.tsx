import { useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { FileSpreadsheet, Download, Info, AlertCircle } from "lucide-react";
import { Route as AuthenticatedRoute } from "#/routes/_authenticated.tsx";

import { Button } from "@/components/ui/button";
import { FileDropzone } from "../../../../../components/dashboard/members/file-drop-zone";
import { useRightSheet } from "#/context/right-sheet";
import { documentMutations } from "#/queries/documents.ts";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table.tsx";
import { StatusBadge } from "#/components/ui/status-badge.tsx";
import { getContext } from "#/integrations/tanstack-query/root-provider";
import { members } from "#/queries/members/index";
import { InviteItemType } from "@lms/contracts";

export function ImportMembersExcelSheetContent() {
  const { closeRightSheet } = useRightSheet();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const parseSheetMutation = useMutation(documentMutations.parseInviteSheet());
  const { queryClient } = getContext();
  const inviteMutation = useMutation(members.invites.add(queryClient));

  const handleFileSelect = (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setSubmitError(null);
    parseSheetMutation.mutate({ file });
  };

  const handleBoxClick = () => {
    fileInputRef.current?.click();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    handleFileSelect(e.dataTransfer.files);
  };

  const data = parseSheetMutation.data;
  const counts = data?.counts;
  const rows = data?.rows ?? [];
  const validRows = rows.filter((r) => r.valid);

  const { me } = AuthenticatedRoute.useRouteContext();

  const handleBulkImportSubmit = async () => {
    if (inviteMutation.isPending || validRows.length === 0) return;

    setSubmitError(null);

    const invites: InviteItemType[] = validRows.map((row) => ({
      email: row.email.trim(),
      role: row.role as InviteItemType["role"],
      ...(row.name.trim() ? { name: row.name.trim() } : {}),
    }));

    try {
      await inviteMutation.mutateAsync({
        invites,
        invitedBy: me.member.id,
      });
      closeRightSheet();
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Unable to send invitations. Please try again.",
      );
    }
  };

  return (
    <div className="flex h-full flex-col gap-5">
      {/* Step 1: Spreadsheet Format & Template */}
      <div className="grid grid-cols-1 gap-3 rounded-lg border border-border bg-muted/30 p-3.5 sm:grid-cols-[1fr_auto] sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-sm font-medium">
            <Info className="size-4 text-muted-foreground" />
            <span>Spreadsheet Format</span>
          </div>
          <p className="text-xs text-muted-foreground">
            Required columns: <span className="font-mono">email</span>,{" "}
            <span className="font-mono">name</span>,{" "}
            <span className="font-mono">role</span> (.xlsx, .xls, or .csv)
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          render={
            <a href="/templates/sample_students_import.xlsx" download>
              <Download className="mr-1.5 size-3.5" />
              Template
            </a>
          }
        />
      </div>

      {/* Step 2: Reusable FileDropzone */}
      <FileDropzone
        fileInputRef={fileInputRef}
        handleBoxClick={handleBoxClick}
        handleDrop={handleDrop}
        handleFileSelect={handleFileSelect}
        accept=".xlsx,.xls,.csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel,text/csv"
        maxSizeLabel="5MB max"
        title={
          parseSheetMutation.isPending
            ? "Parsing spreadsheet..."
            : data?.fileName
              ? `Selected: ${data.fileName}`
              : "Drop your Excel or CSV file here"
        }
        disabled={parseSheetMutation.isPending}
      />

      {parseSheetMutation.isError && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {parseSheetMutation.error.message}
        </div>
      )}

      {/* Step 3: Summary KPI Grid */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="rounded-lg border border-border p-3">
          <div className="text-xs text-muted-foreground">Total Rows</div>
          <div className="mt-1 font-mono text-lg font-semibold">
            {counts ? counts.total : "—"}
          </div>
        </div>
        <div className="rounded-lg border border-border p-3">
          <div className="text-xs text-muted-foreground">Valid</div>
          <div className="mt-1 font-mono text-lg font-semibold text-emerald-600 dark:text-emerald-400">
            {counts ? counts.valid : "—"}
          </div>
        </div>
        <div className="rounded-lg border border-border p-3">
          <div className="text-xs text-muted-foreground">Errors</div>
          <div className="mt-1 font-mono text-lg font-semibold text-destructive">
            {counts ? counts.invalid : "—"}
          </div>
        </div>
      </div>

      {/* Step 4: Preview Table */}
      <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[64px]">Row</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="w-[110px]">Role</TableHead>
              <TableHead className="w-[160px]">Status</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={5}
                  className="h-48 text-center text-xs text-muted-foreground"
                >
                  Upload a spreadsheet to preview and validate student rows
                  before sending invites.
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={`${row.rowNumber}-${row.email}`}
                  className={!row.valid ? "bg-destructive/5" : undefined}
                >
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {row.rowNumber}
                  </TableCell>
                  <TableCell className="max-w-[220px] truncate font-mono text-xs">
                    {row.email || "—"}
                  </TableCell>
                  <TableCell className="max-w-[160px] truncate text-xs">
                    {row.name || "—"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {row.role}
                  </TableCell>
                  <TableCell className="text-xs">
                    {row.valid ? (
                      <StatusBadge status="ACTIVE" label="Ready" showDot />
                    ) : (
                      <div
                        className="flex items-center gap-1.5 text-destructive"
                        title={row.errors.join(", ")}
                      >
                        <AlertCircle className="size-3.5 shrink-0" />
                        <span className="truncate">{row.errors[0]}</span>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Footer Actions */}
      <div className="mt-auto flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted-foreground">
          {validRows.length > 0
            ? `${validRows.length} student(s) ready to invite`
            : "No valid rows ready yet"}
        </span>

        {(parseSheetMutation.isError || submitError) && (
          <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {submitError ?? parseSheetMutation.error?.message}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" onClick={closeRightSheet}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={
              validRows.length === 0 ||
              parseSheetMutation.isPending ||
              inviteMutation.isPending
            }
            onClick={handleBulkImportSubmit}
          >
            <FileSpreadsheet className="mr-1.5 size-4" />
            {inviteMutation.isPending
              ? "Sending..."
              : `Send Invites (${validRows.length})`}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function ImportMembersExcelButton() {
  const { openRightSheet } = useRightSheet();

  const handleOpen = () => {
    openRightSheet({
      title: "Import Students via Excel",
      description:
        "Bulk upload a spreadsheet to invite students and assign workspace roles.",
      size: "xl",
      body: <ImportMembersExcelSheetContent />,
    });
  };

  return (
    <Button type="button" variant="secondary" onClick={handleOpen}>
      <FileSpreadsheet /> Import Excel
    </Button>
  );
}
