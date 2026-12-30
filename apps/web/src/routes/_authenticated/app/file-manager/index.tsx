import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Award,
  Clock,
  Download,
  ExternalLink,
  FileArchive,
  FileCode2,
  FileImage,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  HardDrive,
  Info,
  LayoutGrid,
  List,
  Search,
  ShieldCheck,
  Upload,
} from "lucide-react";

import { Badge } from "#/components/ui/badge.tsx";
import { Button, buttonVariants } from "#/components/ui/button.tsx";
import { Input } from "#/components/ui/input.tsx";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table.tsx";
import { Tabs, TabsList, TabsTrigger } from "#/components/ui/tabs.tsx";
import { useRightSheet } from "#/context/right-sheet";
import { cn } from "#/lib/utils";

export const Route = createFileRoute("/_authenticated/app/file-manager/")({
  component: RouteComponent,
});

type FileCategory =
  "ALL" | "CERTIFICATES" | "COURSES" | "SUBMISSIONS" | "BRANDING";
type ViewMode = "table" | "grid";

interface BucketFileItem {
  id: string;
  name: string;
  key: string;
  category: Exclude<FileCategory, "ALL">;
  mimeType: string;
  sizeLabel: string;
  sizeGb: number;
  uploadedAt: string;
  uploadedBy: string;
}

const PLAN_QUOTA = {
  planName: "Pro Academy Plan",
  usedGb: 68.4,
  allottedGb: 100,
  retentionNote: "Temp imports auto-prune after 30 days",
  accessPolicy: "Tenant-isolated private bucket",
};

const MOCK_BUCKET_FILES: BucketFileItem[] = [
  {
    id: "f-1",
    name: "CERT-2026-8841.pdf",
    key: "tenants/acme/certificates/aarav.sharma@example.edu/CERT-2026-8841.pdf",
    category: "CERTIFICATES",
    mimeType: "application/pdf",
    sizeLabel: "248 KB",
    sizeGb: 0.00025,
    uploadedAt: "Dec 12, 2026",
    uploadedBy: "System • Cert Engine",
  },
  {
    id: "f-2",
    name: "typescript-systems-cover.png",
    key: "tenants/acme/courses/ts-systems/thumbnail.png",
    category: "COURSES",
    mimeType: "image/png",
    sizeLabel: "1.4 MB",
    sizeGb: 0.0014,
    uploadedAt: "Dec 11, 2026",
    uploadedBy: "admin@acme.edu",
  },
  {
    id: "f-3",
    name: "postgres-pooling-notes.pdf",
    key: "tenants/acme/courses/pg-internals/lesson-03-pooling.pdf",
    category: "COURSES",
    mimeType: "application/pdf",
    sizeLabel: "3.2 MB",
    sizeGb: 0.0032,
    uploadedAt: "Dec 10, 2026",
    uploadedBy: "instructor@acme.edu",
  },
  {
    id: "f-4",
    name: "aarav-capstone-submission.zip",
    key: "tenants/acme/submissions/ts-systems/week-4/aarav-capstone.zip",
    category: "SUBMISSIONS",
    mimeType: "application/zip",
    sizeLabel: "8.6 MB",
    sizeGb: 0.0086,
    uploadedAt: "Dec 09, 2026",
    uploadedBy: "aarav.sharma@example.edu",
  },
  {
    id: "f-5",
    name: "sample_students_import.xlsx",
    key: "tenants/acme/imports/sample_students_import.xlsx",
    category: "BRANDING",
    mimeType:
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    sizeLabel: "64 KB",
    sizeGb: 0.00006,
    uploadedAt: "Dec 07, 2026",
    uploadedBy: "admin@acme.edu",
  },
  {
    id: "f-6",
    name: "starter-judge0-testcases.py",
    key: "tenants/acme/courses/dsa-lab/testcases.py",
    category: "COURSES",
    mimeType: "text/x-python",
    sizeLabel: "18 KB",
    sizeGb: 0.00002,
    uploadedAt: "Dec 05, 2026",
    uploadedBy: "instructor@acme.edu",
  },
];

const CATEGORIES: { key: FileCategory; label: string }[] = [
  { key: "ALL", label: "All Files" },
  { key: "CERTIFICATES", label: "Certificates" },
  { key: "COURSES", label: "Course Media" },
  { key: "SUBMISSIONS", label: "Submissions" },
  { key: "BRANDING", label: "Assets & Sheets" },
];

function renderFileIcon(file: BucketFileItem) {
  if (file.mimeType.startsWith("image/")) {
    return <FileImage className="size-4 text-sky-500" />;
  }
  if (file.mimeType === "application/pdf") {
    return <FileText className="size-4 text-rose-500" />;
  }
  if (
    file.mimeType.includes("spreadsheet") ||
    file.name.endsWith(".xlsx") ||
    file.name.endsWith(".csv")
  ) {
    return (
      <FileSpreadsheet className="size-4 text-emerald-600 dark:text-emerald-400" />
    );
  }
  if (file.mimeType.includes("zip") || file.mimeType.includes("archive")) {
    return <FileArchive className="size-4 text-amber-500" />;
  }
  if (
    file.name.endsWith(".py") ||
    file.name.endsWith(".ts") ||
    file.name.endsWith(".json")
  ) {
    return <FileCode2 className="size-4 text-violet-500" />;
  }
  return <FileText className="size-4 text-muted-foreground" />;
}

function FileDetailsSheet({ file }: { file: BucketFileItem }) {
  const { closeRightSheet } = useRightSheet();

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-4">
        <div className="rounded-lg border border-border bg-background p-2.5">
          {renderFileIcon(file)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold">{file.name}</p>
          <p className="font-mono text-muted-foreground">
            {file.sizeLabel} • {file.category}
          </p>
        </div>
      </div>

      <dl className="grid grid-cols-1 gap-4 rounded-xl border border-border bg-card p-4">
        <div className="space-y-1">
          <dt className="text-muted-foreground">Bucket Object Key</dt>
          <dd className="break-all rounded bg-muted/50 p-2 font-mono">
            {file.key}
          </dd>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <dt className="text-muted-foreground">MIME Type</dt>
            <dd className="truncate font-mono">{file.mimeType}</dd>
          </div>
          <div className="space-y-1">
            <dt className="text-muted-foreground">Uploaded</dt>
            <dd className="font-medium">{file.uploadedAt}</dd>
          </div>
        </div>
        <div className="space-y-1">
          <dt className="text-muted-foreground">Uploaded By</dt>
          <dd className="font-medium">{file.uploadedBy}</dd>
        </div>
      </dl>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="ghost" onClick={closeRightSheet}>
          Close
        </Button>
        <Button type="button" variant="outline" disabled>
          <Download className="mr-1.5 size-4" />
          Download (Stub)
        </Button>
      </div>
    </div>
  );
}

function UploadFileSheet({ activeCategory }: { activeCategory: FileCategory }) {
  const { closeRightSheet } = useRightSheet();

  return (
    <div className="flex h-full flex-col gap-4 p-4">
      <div className="space-y-2 rounded-xl border border-dashed border-border bg-muted/20 p-4 text-center">
        <Upload className="mx-auto size-6 text-muted-foreground" />
        <p className="font-medium">Bucket Upload Placeholder</p>
        <p className="text-muted-foreground">
          Target prefix:{" "}
          <span className="font-mono">
            {activeCategory === "ALL"
              ? "tenants/{tenantId}/uploads/"
              : `tenants/{tenantId}/${activeCategory.toLowerCase()}/`}
          </span>
        </p>
      </div>

      <p className="text-muted-foreground">
        Connect your presigned upload or multipart API route here when ready.
      </p>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-4">
        <Button type="button" variant="ghost" onClick={closeRightSheet}>
          Cancel
        </Button>
        <Button type="button" onClick={closeRightSheet}>
          Done
        </Button>
      </div>
    </div>
  );
}

function RouteComponent() {
  const { openRightSheet } = useRightSheet();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<FileCategory>("ALL");
  const [viewMode, setViewMode] = useState<ViewMode>("table");

  const usagePercent = Math.min(
    100,
    Math.round((PLAN_QUOTA.usedGb / PLAN_QUOTA.allottedGb) * 100),
  );
  const remainingGb = Math.max(
    0,
    Number((PLAN_QUOTA.allottedGb - PLAN_QUOTA.usedGb).toFixed(1)),
  );

  const filteredFiles = MOCK_BUCKET_FILES.filter((file) => {
    const matchesCategory = category === "ALL" || file.category === category;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      file.name.toLowerCase().includes(q) ||
      file.key.toLowerCase().includes(q) ||
      file.uploadedBy.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const handleInspect = (file: BucketFileItem) => {
    openRightSheet({
      title: "File Details",
      description: "Inspect bucket object metadata and storage path.",
      size: "md",
      body: <FileDetailsSheet file={file} />,
    });
  };

  const handleUploadStub = () => {
    openRightSheet({
      title: "Upload Files to Bucket",
      description: "Select or upload workspace files into your object store.",
      size: "md",
      body: <UploadFileSheet activeCategory={category} />,
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4">
      {/* 1. Header Grid */}
      <header className="grid grid-cols-1 gap-4 border-b border-border pb-4 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight">File Manager</h1>
            <Badge variant="outline" className="font-mono">
              {PLAN_QUOTA.planName}
            </Badge>
          </div>
          <p className="text-muted-foreground">
            Manage your academy&apos;s allotted bucket capacity, course media,
            student submissions, and certificates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/app/file-manager/certificates"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            <Award className="mr-1.5 size-4" />
            Certificates
          </Link>
          <Button type="button" onClick={handleUploadStub}>
            <Upload className="mr-1.5 size-4" />
            Upload File
          </Button>
        </div>
      </header>

      {/* 2. Main Plan Bucket Quota Meter + Supporting Academy Storage Info */}
      <section
        aria-label="Plan storage quota"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        {/* Primary Plan Quota Meter (8 cols) */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-4 lg:col-span-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_auto] sm:items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <HardDrive className="size-4 text-primary" />
                <h2 className="font-semibold">Allotted Plan Bucket Space</h2>
              </div>
              <p className="text-muted-foreground">
                Included with{" "}
                <span className="font-medium text-foreground">
                  {PLAN_QUOTA.planName}
                </span>{" "}
                • <span className="font-mono">{remainingGb} GB</span> remaining
              </p>
            </div>

            <div className="font-mono font-semibold sm:text-right">
              <span>{PLAN_QUOTA.usedGb} GB</span>
              <span className="text-muted-foreground">
                {" "}
                / {PLAN_QUOTA.allottedGb} GB ({usagePercent}%)
              </span>
            </div>
          </div>

          {/* Progress Bar Meter */}
          <div className="space-y-2">
            <div
              role="progressbar"
              aria-valuenow={usagePercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Plan storage usage"
              className="h-3 w-full overflow-hidden rounded-full bg-muted"
            >
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-300",
                  usagePercent >= 90
                    ? "bg-destructive"
                    : usagePercent >= 75
                      ? "bg-amber-500"
                      : "bg-primary",
                )}
                style={{ width: `${usagePercent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1 sm:grid-cols-4">
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="text-muted-foreground">Course Media</p>
                <p className="mt-1 font-mono font-semibold">41.2 GB</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="text-muted-foreground">Submissions</p>
                <p className="mt-1 font-mono font-semibold">19.8 GB</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="text-muted-foreground">Certificates</p>
                <p className="mt-1 font-mono font-semibold">5.6 GB</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="text-muted-foreground">Assets &amp; Sheets</p>
                <p className="mt-1 font-mono font-semibold">1.8 GB</p>
              </div>
            </div>
          </div>
        </div>

        {/* Supporting Academy Governance & Shortcuts (4 cols) */}
        <div className="grid grid-cols-1 gap-4 lg:col-span-4">
          <div className="grid grid-cols-[1fr_auto] items-start gap-4 rounded-xl border border-border bg-card p-4">
            <div className="space-y-1">
              <p className="text-muted-foreground">Storage Policy</p>
              <p className="font-semibold">{PLAN_QUOTA.accessPolicy}</p>
              <p className="text-muted-foreground">
                Signed URLs generated per session
              </p>
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-2 text-muted-foreground">
              <ShieldCheck className="size-4" />
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto] items-start gap-4 rounded-xl border border-border bg-card p-4">
            <div className="space-y-1">
              <p className="text-muted-foreground">Lifecycle &amp; Cleanup</p>
              <p className="font-semibold">{PLAN_QUOTA.retentionNote}</p>
              <Link
                to="/app/file-manager/certificates"
                className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
              >
                Manage certificates
                <ExternalLink className="size-4" />
              </Link>
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-2 text-muted-foreground">
              <Clock className="size-4" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. Browser Toolbar + Files View */}
      <section
        aria-label="File browser"
        className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FolderOpen className="size-4 text-muted-foreground" />
            <h2 className="font-semibold">Academy Files</h2>
          </div>
          <span className="font-mono text-muted-foreground">
            {filteredFiles.length}{" "}
            {filteredFiles.length === 1 ? "item" : "items"}
          </span>
        </div>

        <Tabs
          value={category}
          onValueChange={(value) => setCategory(value as FileCategory)}
          className="flex flex-col gap-4"
        >
          {/* Tabs + Search / View Controls Grid */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
            <TabsList className="h-auto w-fit flex-wrap justify-start">
              {CATEGORIES.map((cat) => (
                <TabsTrigger key={cat.key} value={cat.key}>
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search file name or uploader..."
                  className="pl-9"
                />
              </div>

              <div className="inline-flex rounded-lg border border-border p-1">
                <Button
                  type="button"
                  variant={viewMode === "table" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("table")}
                  aria-label="Table view"
                >
                  <List className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant={viewMode === "grid" ? "secondary" : "ghost"}
                  size="icon"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                >
                  <LayoutGrid className="size-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Table or Grid File List */}
          {filteredFiles.length === 0 ? (
            <div className="grid h-44 place-items-center rounded-lg border border-dashed border-border p-4 text-center text-muted-foreground">
              No files match the current filter or search query.
            </div>
          ) : viewMode === "table" ? (
            <div className="overflow-x-auto rounded-lg border border-border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>File</TableHead>
                    <TableHead className="w-[160px]">Category</TableHead>
                    <TableHead className="hidden md:table-cell">
                      Uploaded By
                    </TableHead>
                    <TableHead className="w-[110px]">Size</TableHead>
                    <TableHead className="hidden w-[140px] sm:table-cell">
                      Uploaded
                    </TableHead>
                    <TableHead className="w-[90px] text-right">
                      Details
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredFiles.map((file) => (
                    <TableRow key={file.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          {renderFileIcon(file)}
                          <span className="truncate font-medium">
                            {file.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="font-mono">
                          {file.category}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden max-w-[220px] truncate text-muted-foreground md:table-cell">
                        {file.uploadedBy}
                      </TableCell>
                      <TableCell className="font-mono text-muted-foreground">
                        {file.sizeLabel}
                      </TableCell>
                      <TableCell className="hidden text-muted-foreground sm:table-cell">
                        {file.uploadedAt}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleInspect(file)}
                          title="Inspect File"
                        >
                          <Info className="size-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-muted/15 p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="rounded-lg border border-border bg-background p-2">
                        {renderFileIcon(file)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{file.name}</p>
                        <p className="font-mono text-muted-foreground">
                          {file.sizeLabel} • {file.uploadedAt}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="shrink-0 font-mono">
                      {file.category}
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 text-muted-foreground">
                    <span className="truncate">{file.uploadedBy}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleInspect(file)}
                    >
                      Inspect
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Tabs>
      </section>
    </div>
  );
}
