import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  FileCheck2,
  FolderArchive,
  Mail,
  Plus,
  Search,
  Send,
  Settings2,
  Sparkles,
  UserCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "#/components/ui/table.tsx";
import { StatusBadge } from "#/components/ui/status-badge.tsx";
import { useRightSheet } from "#/context/right-sheet";

export const Route = createFileRoute(
  "/_authenticated/app/file-manager/certificates",
)({
  component: RouteComponent,
});

type DeliveryState = "SENT" | "NOT_SENT" | "FAILED";

interface StudentCertificateRecord {
  id: string;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  templateName: string;
  bucketKey: string;
  status: "ACTIVE" | "PENDING" | "REVOKED";
  emailDelivery: DeliveryState;
  lastEmailedAt: string | null;
  issuedAt: string;
}

const MOCK_KPI_STATS = [
  {
    label: "Student Certificates",
    value: "1,284",
    sublabel: "Indexed in storage bucket",
    icon: Award,
  },
  {
    label: "Emailed to Students",
    value: "1,162",
    sublabel: "Delivered via mail",
    icon: Mail,
  },
  {
    label: "Pending Mail Dispatch",
    value: "98",
    sublabel: "Ready to trigger send",
    icon: Send,
  },
  {
    label: "Bucket Footprint",
    value: "318 MB",
    sublabel: "Existing PDF credentials",
    icon: FolderArchive,
  },
] as const;

const MOCK_TEMPLATES = [
  {
    id: "tpl-1",
    name: "Standard Course Completion",
    orientation: "Landscape • A4",
    variables: [
      "{{studentName}}",
      "{{studentEmail}}",
      "{{courseTitle}}",
      "{{credentialId}}",
    ],
    isDefault: true,
    updatedAt: "Dec 10, 2026",
  },
  {
    id: "tpl-2",
    name: "Honors & Distinction",
    orientation: "Landscape • A4",
    variables: [
      "{{studentName}}",
      "{{courseTitle}}",
      "{{score}}",
      "{{instructorName}}",
    ],
    isDefault: false,
    updatedAt: "Dec 04, 2026",
  },
] as const;

const MOCK_STUDENT_CERTIFICATES: StudentCertificateRecord[] = [
  {
    id: "CERT-2026-8841",
    studentName: "Aarav Sharma",
    studentEmail: "aarav.sharma@example.edu",
    courseTitle: "Full-Stack TypeScript & Systems",
    templateName: "Standard Course Completion",
    bucketKey: "certificates/aarav.sharma@example.edu/CERT-2026-8841.pdf",
    status: "ACTIVE",
    emailDelivery: "SENT",
    lastEmailedAt: "Dec 12, 2026 • 10:15 AM",
    issuedAt: "Dec 12, 2026",
  },
  {
    id: "CERT-2026-8840",
    studentName: "Priya Nair",
    studentEmail: "priya.nair@example.edu",
    courseTitle: "PostgreSQL Internals & Scaling",
    templateName: "Honors & Distinction",
    bucketKey: "certificates/priya.nair@example.edu/CERT-2026-8840.pdf",
    status: "ACTIVE",
    emailDelivery: "NOT_SENT",
    lastEmailedAt: null,
    issuedAt: "Dec 11, 2026",
  },
  {
    id: "CERT-2026-8839",
    studentName: "Rohan Verma",
    studentEmail: "rohan.verma@example.edu",
    courseTitle: "Algorithms & Data Structures",
    templateName: "Standard Course Completion",
    bucketKey: "certificates/rohan.verma@example.edu/CERT-2026-8839.pdf",
    status: "ACTIVE",
    emailDelivery: "FAILED",
    lastEmailedAt: "Dec 11, 2026 • 04:40 PM",
    issuedAt: "Dec 11, 2026",
  },
  {
    id: "CERT-2026-8838",
    studentName: "Ananya Iyer",
    studentEmail: "ananya.iyer@example.edu",
    courseTitle: "Distributed Systems Fundamentals",
    templateName: "Standard Course Completion",
    bucketKey: "certificates/ananya.iyer@example.edu/CERT-2026-8838.pdf",
    status: "REVOKED",
    emailDelivery: "SENT",
    lastEmailedAt: "Dec 09, 2026 • 02:05 PM",
    issuedAt: "Dec 09, 2026",
  },
];

function SendCertificateEmailSheet({
  cert,
}: {
  cert: StudentCertificateRecord;
}) {
  const { closeRightSheet } = useRightSheet();
  const [customNote, setCustomNote] = useState("");

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="rounded-lg border border-border bg-muted/30 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-medium">{cert.id}</span>
          <StatusBadge status={cert.status} showDot />
        </div>
        <div>
          <p className="text-sm font-semibold">{cert.studentName}</p>
          <p className="font-mono text-xs text-muted-foreground">
            {cert.studentEmail}
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          Course: <span className="text-foreground">{cert.courseTitle}</span>
        </p>
        <p className="truncate font-mono text-[11px] text-muted-foreground">
          Bucket: {cert.bucketKey}
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium">
          Optional Admin Note (Mock)
        </label>
        <Input
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
          placeholder="Add a congratulatory note for the student email..."
          className="text-xs"
        />
        <p className="text-[11px] text-muted-foreground">
          Last email status:{" "}
          <span className="font-mono">{cert.emailDelivery}</span>
          {cert.lastEmailedAt ? ` (${cert.lastEmailedAt})` : ""}
        </p>
      </div>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-3">
        <Button type="button" variant="ghost" onClick={closeRightSheet}>
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => {
            // TODO: Wire to mail dispatch API endpoint
            closeRightSheet();
          }}
        >
          <Send className="mr-1.5 size-3.5" />
          Send Certificate Mail
        </Button>
      </div>
    </div>
  );
}

function GenerateCertificateSheet({
  defaultTemplateName,
}: {
  defaultTemplateName: string;
}) {
  const { closeRightSheet } = useRightSheet();
  const [studentEmail, setStudentEmail] = useState("");
  const [courseTitle, setCourseTitle] = useState("");
  const [sendImmediately, setSendImmediately] = useState(true);

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="rounded-lg border border-border bg-muted/30 p-3.5 text-xs text-muted-foreground">
        Generates a PDF certificate using{" "}
        <span className="font-medium text-foreground">
          {defaultTemplateName}
        </span>{" "}
        and stores it under the student&apos;s bucket path.
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Student Email</label>
          <Input
            value={studentEmail}
            onChange={(e) => setStudentEmail(e.target.value)}
            placeholder="student@example.edu"
            className="text-xs"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium">Course / Program</label>
          <Input
            value={courseTitle}
            onChange={(e) => setCourseTitle(e.target.value)}
            placeholder="Full-Stack TypeScript & Systems"
            className="text-xs"
          />
        </div>
        <label className="flex items-center gap-2 text-xs">
          <input
            type="checkbox"
            checked={sendImmediately}
            onChange={(e) => setSendImmediately(e.target.checked)}
            className="rounded border-border"
          />
          <span>Email certificate to student immediately after generation</span>
        </label>
      </div>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-3">
        <Button type="button" variant="ghost" onClick={closeRightSheet}>
          Cancel
        </Button>
        <Button
          type="button"
          onClick={() => {
            // TODO: Wire to generate certificate API
            closeRightSheet();
          }}
        >
          <Sparkles className="mr-1.5 size-3.5" />
          Generate &amp; Save
        </Button>
      </div>
    </div>
  );
}

function ConfigureTemplateSheet({ templateName }: { templateName: string }) {
  const { closeRightSheet } = useRightSheet();
  const [name, setName] = useState(templateName);

  return (
    <div className="flex h-full flex-col gap-5">
      <div className="space-y-1.5">
        <label className="text-xs font-medium">Template Name</label>
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="text-xs"
        />
      </div>

      <div className="rounded-lg border border-border bg-muted/20 p-3.5 text-xs text-muted-foreground space-y-1">
        <p className="font-medium text-foreground">
          Template &amp; Mail Settings (Mock)
        </p>
        <p>
          Configure layout fields, signature blocks, and default email subject
          variables once the template API is ready.
        </p>
      </div>

      <div className="mt-auto flex items-center justify-end gap-2 border-t border-border pt-3">
        <Button type="button" variant="ghost" onClick={closeRightSheet}>
          Cancel
        </Button>
        <Button type="button" onClick={closeRightSheet}>
          <FileCheck2 className="mr-1.5 size-3.5" />
          Save Configuration
        </Button>
      </div>
    </div>
  );
}

function RouteComponent() {
  const { openRightSheet } = useRightSheet();
  const [search, setSearch] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    MOCK_TEMPLATES[0].id,
  );

  const activeTemplate =
    MOCK_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
    MOCK_TEMPLATES[0];

  const filteredRecords = MOCK_STUDENT_CERTIFICATES.filter(
    (item) =>
      item.studentName.toLowerCase().includes(search.toLowerCase()) ||
      item.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.courseTitle.toLowerCase().includes(search.toLowerCase()),
  );

  const handleOpenSendMail = (cert: StudentCertificateRecord) => {
    openRightSheet({
      title: "Send Certificate via Email",
      description: `Dispatch ${cert.id} from bucket to ${cert.studentName}.`,
      size: "md",
      body: <SendCertificateEmailSheet cert={cert} />,
    });
  };

  const handleOpenGenerate = () => {
    openRightSheet({
      title: "Generate Student Certificate",
      description:
        "Create a new certificate in the bucket and optionally email the student.",
      size: "lg",
      body: (
        <GenerateCertificateSheet defaultTemplateName={activeTemplate.name} />
      ),
    });
  };

  const handleOpenConfigure = () => {
    openRightSheet({
      title: "Configure Certificate Template",
      description: "Adjust layout placeholders and email delivery defaults.",
      size: "lg",
      body: <ConfigureTemplateSheet templateName={activeTemplate.name} />,
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4">
      {/* 1. Header Grid */}
      <header className="grid grid-cols-1 gap-4 border-b border-border pb-5 md:grid-cols-[1fr_auto] md:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">
              Student Certificates
            </h1>
            <span className="rounded-md border border-border bg-muted/50 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
              Bucket + Mail • Mock
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            Manage existing student certificates in your bucket, generate new
            ones, and trigger certificate emails to students.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={handleOpenConfigure}>
            <Settings2 className="mr-1.5 size-4" />
            Configure Template
          </Button>
          <Button type="button" onClick={handleOpenGenerate}>
            <Sparkles className="mr-1.5 size-4" />
            Generate Certificate
          </Button>
        </div>
      </header>

      {/* 2. KPI Grid */}
      <section
        aria-label="Certificate and mail metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {MOCK_KPI_STATS.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="grid grid-cols-[1fr_auto] items-start gap-3 rounded-xl border border-border bg-card p-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p className="font-mono text-2xl font-semibold tracking-tight">
                  {stat.value}
                </p>
                <p className="text-xs text-muted-foreground">{stat.sublabel}</p>
              </div>
              <div className="rounded-lg border border-border bg-muted/40 p-2 text-muted-foreground">
                <Icon className="size-4" />
              </div>
            </div>
          );
        })}
      </section>

      {/* 3. Student-Wise Certificate & Mail Dispatch Table (Primary Section) */}
      <section
        aria-label="Student-wise certificates"
        className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="flex items-center gap-2">
            <UserCheck className="size-4 text-muted-foreground" />
            <div>
              <h2 className="text-base font-semibold">
                Student Certificates &amp; Mail Dispatch
              </h2>
              <p className="text-xs text-muted-foreground">
                View existing bucket certificates per student and trigger or
                resend emails.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by student, email, ID..."
                className="h-8 pl-8 text-xs"
              />
            </div>
            <Button type="button" variant="outline" size="sm">
              Sync Bucket
            </Button>
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[140px]">Certificate ID</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Course</TableHead>
                <TableHead className="w-[145px]">Mail Status</TableHead>
                <TableHead className="w-[110px]">Status</TableHead>
                <TableHead className="w-[210px] text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRecords.length === 0 ? (
                <TableRow className="hover:bg-transparent">
                  <TableCell
                    colSpan={6}
                    className="h-32 text-center text-xs text-muted-foreground"
                  >
                    No student certificates match your filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredRecords.map((cert) => (
                  <TableRow key={cert.id}>
                    <TableCell className="font-mono text-xs font-medium">
                      <div>{cert.id}</div>
                      <div className="text-[10px] text-muted-foreground">
                        {cert.issuedAt}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-xs font-medium">
                        {cert.studentName}
                      </div>
                      <div className="font-mono text-[11px] text-muted-foreground">
                        {cert.studentEmail}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <div>{cert.courseTitle}</div>
                      <div className="truncate font-mono text-[11px] text-muted-foreground">
                        {cert.bucketKey}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                        <Mail className="size-3 text-muted-foreground" />
                        {cert.emailDelivery}
                      </span>
                      {cert.lastEmailedAt && (
                        <div className="text-[10px] text-muted-foreground">
                          {cert.lastEmailedAt}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={cert.status} showDot />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2 text-xs"
                          onClick={() => handleOpenSendMail(cert)}
                        >
                          <Send className="mr-1 size-3" />
                          {cert.emailDelivery === "SENT"
                            ? "Resend"
                            : "Send Mail"}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          title="Open Certificate in Bucket"
                        >
                          <ExternalLink className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7"
                          title="Download PDF"
                        >
                          <Download className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* 4. Secondary Grid: Template Picker + Preview */}
      <section
        aria-label="Template selector and preview"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">Templates</h2>
              <p className="text-xs text-muted-foreground">
                Used when generating new student certificates.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleOpenConfigure}
            >
              <Plus className="mr-1 size-3.5" />
              New
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {MOCK_TEMPLATES.map((tpl) => {
              const selected = tpl.id === selectedTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={`grid grid-cols-[1fr_auto] items-center gap-2 rounded-lg border p-3 text-left transition-colors ${
                    selected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">{tpl.name}</span>
                      {tpl.isDefault && (
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 font-mono text-[10px] text-primary">
                          DEFAULT
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-muted-foreground">
                      {tpl.orientation} • {tpl.updatedAt}
                    </p>
                  </div>
                  {selected && <CheckCircle2 className="size-4 text-primary" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold">
                Preview — {activeTemplate.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                Placeholder layout before PDF rendering.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenConfigure}
            >
              Edit in Sidebar
            </Button>
          </div>

          <div className="grid aspect-[16/9] w-full place-items-center rounded-lg border-2 border-dashed border-border bg-muted/20 p-5">
            <div className="flex h-full w-full max-w-md flex-col items-center justify-between rounded-md border border-border bg-background p-5 text-center">
              <p className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
                Certificate of Completion
              </p>
              <div className="space-y-1">
                <p className="border-b border-border px-5 pb-1 font-serif text-lg font-semibold">
                  {"{{studentName}}"}
                </p>
                <p className="text-xs text-muted-foreground">
                  Completed{" "}
                  <span className="font-medium text-foreground">
                    {"{{courseTitle}}"}
                  </span>
                </p>
              </div>
              <p className="font-mono text-[10px] text-muted-foreground">
                {"{{credentialId}}"} • {"{{studentEmail}}"}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
