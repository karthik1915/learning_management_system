import React from "react";
import { Link } from "@tanstack/react-router";
import {
  Activity,
  Award,
  BookOpen,
  FolderOpen,
  KeyRound,
  MailPlus,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";

import { Badge } from "#/components/ui/badge.tsx";
import { buttonVariants } from "#/components/ui/button.tsx";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "#/components/ui/card.tsx";
import { cn } from "#/lib/utils";

export interface MePayload {
  user: {
    id: string;
    name: string;
    email: string;
  };
  tenant: {
    id: string;
    slug: string;
    name: string;
    status: string;
    timezone: string;
    locale: string;
    logoUrl: string | null;
    primaryColor: string | null;
  };
  member: {
    id: string;
    status: string;
    joinedAt: string;
    displayName: string;
    phone?: string | null;
    admissionNo?: string | null;
  };
  roles: Array<{ code: string; name: string }>;
  permissions: string[];
}

interface AdminDashboardOverviewProps {
  me: MePayload;
}

const MOCK_ADMIN_KPIS = [
  {
    label: "Active Members",
    value: "248",
    detail: "214 students • 18 instructors • 16 staff",
    icon: Users,
    iconClass: "text-emerald-500",
  },
  {
    label: "Published Courses",
    value: "14",
    detail: "3 drafts in review",
    icon: BookOpen,
    iconClass: "text-violet-500",
  },
  {
    label: "Pending Invitations",
    value: "19",
    detail: "Awaiting acceptance",
    icon: MailPlus,
    iconClass: "text-purple-500",
  },
  {
    label: "Certificates Issued",
    value: "1,284",
    detail: "Stored in academy bucket",
    icon: Award,
    iconClass: "text-pink-500",
  },
] as const;

const MOCK_ACTION_QUEUE = [
  {
    id: "q-1",
    label: "Review pending student invitations",
    badge: "19 pending",
    to: "/app/members/invites" as const,
    icon: MailPlus,
    iconClass: "text-purple-500",
  },
  {
    id: "q-2",
    label: "Dispatch ready student certificates",
    badge: "98 unsent",
    to: "/app/file-manager/certificates" as const,
    icon: Award,
    iconClass: "text-rose-500",
  },
  {
    id: "q-3",
    label: "Inspect academy bucket & quota",
    badge: "68.4 / 100 GB",
    to: "/app/file-manager" as const,
    icon: FolderOpen,
    iconClass: "text-emerald-500",
  },
] as const;

const MOCK_RECENT_ACTIVITY = [
  {
    id: "act-1",
    title: "Bulk member batch uploaded",
    meta: "24 student invites queued • 2 hours ago",
    icon: UserCheck,
    iconClass: "text-emerald-500",
  },
  {
    id: "act-2",
    title: "Course curriculum updated",
    meta: "Full-Stack TypeScript & Systems • Yesterday",
    icon: BookOpen,
    iconClass: "text-violet-500",
  },
  {
    id: "act-3",
    title: "Certificate batch verified",
    meta: "12 PDFs synced to object storage • Dec 11, 2026",
    icon: Award,
    iconClass: "text-pink-500",
  },
] as const;

export const AdminDashboardOverview: React.FC<AdminDashboardOverviewProps> = ({
  me,
}) => {
  const joinedDate = new Date(me.member.joinedAt).toLocaleDateString(
    me.tenant.locale || "en-IN",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );

  return (
    <div className="flex flex-col gap-4">
      {/* Admin Header Card */}
      <Card>
        <CardHeader className="grid grid-cols-1 gap-x-4 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-x-6">
          <div className="min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <CardTitle className="text-2xl font-bold tracking-tight">
                Welcome back, {me.member.displayName || me.user.name}
              </CardTitle>
              <Badge>{me.tenant.status}</Badge>
              {me.roles.map((role) => (
                <Badge key={role.code} variant="outline" className="font-mono">
                  {role.name}
                </Badge>
              ))}
            </div>
            <CardDescription className="truncate">
              {me.tenant.name} ({me.tenant.slug}) • {me.tenant.timezone}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2 lg:shrink-0 lg:justify-end">
            <Link
              to="/app/members/invites"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <MailPlus className="mr-1.5 size-4" />
              Invite Members
            </Link>
            <Link
              to="/app/courses"
              className={cn(buttonVariants({ variant: "default" }))}
            >
              <Sparkles className="mr-1.5 size-4" />
              Manage Courses
            </Link>
          </div>
        </CardHeader>
      </Card>

      {/* Admin KPI Cards Grid */}
      <section
        aria-label="Academy key metrics"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {MOCK_ADMIN_KPIS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-2">
                <CardDescription className="font-medium">
                  {kpi.label}
                </CardDescription>
                <Icon className={cn("size-5 shrink-0", kpi.iconClass)} />
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="font-mono text-2xl font-semibold tracking-tight">
                  {kpi.value}
                </p>
                <p className="text-muted-foreground">{kpi.detail}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Main Workspace Grid: Action Queue + Recent Activity */}
      <section
        aria-label="Admin operations"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-violet-500" />
              <CardTitle>Admin Action Queue</CardTitle>
            </div>
            <Badge variant="secondary" className="font-mono">
              Mock
            </Badge>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {MOCK_ACTION_QUEUE.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  to={item.to}
                  className="flex items-center justify-between gap-4 py-1 transition-opacity hover:opacity-80"
                >
                  <span className="flex items-center gap-2.5 font-medium">
                    <Icon className={cn("size-4 shrink-0", item.iconClass)} />
                    <span>{item.label}</span>
                  </span>
                  <Badge variant="outline" className="font-mono">
                    {item.badge}
                  </Badge>
                </Link>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Activity className="size-4 text-emerald-500" />
              <CardTitle>Recent Academy Activity</CardTitle>
            </div>
            <span className="text-muted-foreground">Last 7 days</span>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {MOCK_RECENT_ACTIVITY.map((entry) => {
              const Icon = entry.icon;
              return (
                <div key={entry.id} className="flex items-start gap-2.5">
                  <Icon
                    className={cn("mt-0.5 size-4 shrink-0", entry.iconClass)}
                  />
                  <div className="space-y-0.5">
                    <p className="font-medium">{entry.title}</p>
                    <p className="text-muted-foreground">{entry.meta}</p>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </section>

      {/* Bottom Governance Grid: Member Profile + Active Permissions */}
      <section
        aria-label="Workspace identity and access"
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-emerald-500" />
              <span>Admin Member Profile</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <dt className="text-muted-foreground">Email</dt>
                <dd className="truncate font-mono">{me.user.email}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Admission No</dt>
                <dd className="font-mono">{me.member.admissionNo ?? "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Phone</dt>
                <dd className="font-mono">{me.member.phone ?? "—"}</dd>
              </div>
              <div className="space-y-1">
                <dt className="text-muted-foreground">Joined</dt>
                <dd className="font-medium">{joinedDate}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <KeyRound className="size-4 text-pink-500" />
              <span>Granted Permissions</span>
            </CardTitle>
            <span className="font-mono text-muted-foreground">
              {me.permissions.length} scopes
            </span>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {me.permissions.map((perm) => (
                <Badge key={perm} variant="secondary" className="font-mono">
                  {perm}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};
