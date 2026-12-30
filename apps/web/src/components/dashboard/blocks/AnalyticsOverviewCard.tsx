"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, CalendarDays } from "@keyline-icons/react";

import {
  NativeSelect,
  NativeSelectOption,
} from "#/components/ui/native-select";
import { cn } from "@/lib/utils";

import { Gauge, Heatmap, LineChart, Pie } from "./charts";
import * as sample from "./data";
import type {
  ActivityMetric,
  Channel,
  ChannelStats,
  Granularity,
  Metric,
  Period,
} from "./data";
import {
  CardHeader,
  compact,
  Delta,
  focusRing,
  Glyph,
  HATCH,
  num,
  OTHERS,
  Panel,
  SERIES,
} from "./parts";
import { Card } from "#/components/ui/card.tsx";

export type CourseAnalyticsProps = {
  title?: string;
  courses?: Record<Channel, sample.ChannelStats>;
  defaultPeriod?: Period;
  /** Pin "now" (tests, screenshots). Otherwise the real clock, read after mount. */
  now?: Date;
  className?: string;
};

const COURSE_META: Record<
  Channel,
  { title: string; code: string; instructor: string }
> = {
  facebook: {
    title: "Full-Stack TypeScript",
    code: "CS-101",
    instructor: "Core Track",
  },
  x: {
    title: "PostgreSQL Internals",
    code: "DB-204",
    instructor: "Systems",
  },
  instagram: {
    title: "Distributed Systems",
    code: "AR-310",
    instructor: "Advanced",
  },
};

const METRIC_LABELS: Record<Metric, { label: string; noun: string }> = {
  followers: { label: "Enrollments", noun: "new enrollments" },
  likes: { label: "Lessons", noun: "lessons completed" },
  comments: { label: "Quizzes", noun: "quizzes submitted" },
};

const COHORT_LABELS = ["Unassigned", "Self-Paced", "Cohort A", "Enterprise"];

const SERVER_NOW = new Date(2026, 11, 5, 10, 0);
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) =>
  d.toLocaleDateString("en-US", o);
const hourLabel = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;

export function CourseAnalytics({
  title = "Course Analytics",
  courses = sample.channels,
  defaultPeriod = 30,
  now: nowProp,
  className,
}: CourseAnalyticsProps) {
  const [now, setNow] = useState(nowProp ?? SERVER_NOW);
  const [period, setPeriod] = useState<Period>(defaultPeriod);

  useEffect(() => {
    if (!nowProp) setNow(new Date());
  }, [nowProp]);

  const k = sample.periodScale(period);

  return (
    <div
      className={cn(
        "@container min-h-full bg-muted p-4 font-sans text-foreground dark:bg-background",
        className,
      )}
    >
      {/* ------------------------------ Header ------------------------------ */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="min-w-0 truncate text-2xl font-semibold tracking-tight">
            {title}
          </h1>
          <p className="text-sm text-muted-foreground">
            Student enrollments, lesson completion velocity, and peak study
            windows
          </p>
        </div>
        <PeriodSelect period={period} onPeriod={setPeriod} now={now} />
      </header>

      {/* ------------------------------ Grid ------------------------------ */}
      <div className="mt-4 grid grid-cols-1 gap-4 @5xl:grid-cols-[406px_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-4 @2xl:grid @2xl:grid-cols-2 @5xl:flex">
          <EnrollmentOverviewCard courses={courses} k={k} />
          <StudyActivityCard k={k} />
        </div>
        <div className="flex min-w-0 flex-col gap-4">
          <EnrollmentVelocityCard courses={courses} k={k} now={now} />
          <div className="grid flex-1 grid-cols-1 gap-4 @2xl:grid-cols-2 @5xl:grid-cols-[323px_minmax(0,1fr)]">
            <LearnerTrackCard period={period} />
            <CourseBreakdownCard
              courses={courses}
              period={period}
              k={k}
              now={now}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------- Native Select ----------------------------- */

function FilterSelect<T extends string>({
  label,
  value,
  onChange,
  options,
  icon,
  className,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { id: T; label: string }[];
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      {icon ? (
        <span className="pointer-events-none shrink-0 text-foreground/70">
          {icon}
        </span>
      ) : null}
      <NativeSelect
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className="text-[13px] font-medium tabular-nums"
      >
        {options.map((opt) => (
          <NativeSelectOption key={opt.id} value={opt.id}>
            {opt.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

function PeriodSelect({
  period,
  onPeriod,
  now,
}: {
  period: Period;
  onPeriod: (p: Period) => void;
  now: Date;
}) {
  const start = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() - period,
  );
  const same = start.getFullYear() === now.getFullYear();
  const rangeLabel = `${fmt(start, same ? { month: "short", day: "numeric" } : { month: "short", day: "numeric", year: "numeric" })} - ${fmt(now, { month: "short", day: "numeric", year: "numeric" })}`;

  return (
    <FilterSelect
      label={`Reporting period (${rangeLabel})`}
      value={String(period)}
      onChange={(v) => onPeriod(Number(v) as Period)}
      icon={<CalendarDays className="size-4" aria-hidden />}
      options={sample.PERIODS.map((p) => ({
        id: String(p.id),
        label: `${p.label} · ${rangeLabel}`,
      }))}
    />
  );
}

/* ---------------------------------- Overview ---------------------------------- */

function EnrollmentOverviewCard({
  courses,
  k,
}: {
  courses: Record<Channel, ChannelStats>;
  k: number;
}) {
  const [metric, setMetric] = useState<Metric>("followers");
  const [focus, setFocus] = useState<Channel | null>(null);

  const m = sample.METRICS.find((x) => x.id === metric)!;
  const metaLabel = METRIC_LABELS[metric];
  const values = sample.today[metric];
  const total = Object.values(values).reduce((a, b) => a + b, 0);
  const lead = sample.CHANNELS.reduce((a, b) =>
    values[b.id] > values[a.id] ? b : a,
  );

  return (
    <Card aria-label="Enrollment overview" className="p-4">
      <CardHeader title="Today's Activity">
        <FilterSelect
          label="Overview metric"
          value={metric}
          onChange={setMetric}
          options={sample.METRICS.map((x) => ({
            id: x.id,
            label: METRIC_LABELS[x.id].label,
          }))}
        />
      </CardHeader>

      <Gauge
        parts={sample.CHANNELS.map((c) => ({ id: c.id, value: values[c.id] }))}
        goal={m.goal}
        active={focus}
        className="mx-auto mt-4"
      >
        <span className="text-[35px] leading-10 font-semibold tracking-[-0.03em] tabular-nums">
          {num(focus ? values[focus] : total)}
        </span>
        <span className="mt-1 text-[12.5px] leading-4 text-foreground/75">
          {focus
            ? `in ${COURSE_META[focus].title}`
            : `of ${compact(m.goal)} ${metaLabel.noun}`}
        </span>
        <span className="sr-only">, most in {COURSE_META[lead.id].title}</span>
      </Gauge>

      <div className="mt-4 rounded-[12px] bg-muted/80 p-3 dark:bg-muted/40">
        <h3 className="text-[13.5px] leading-5 font-medium text-foreground/80">
          Course Snapshots
        </h3>
        <div className="mt-3 grid snap-x auto-cols-[minmax(122px,1fr)] grid-flow-col gap-2 overflow-x-auto [scrollbar-width:none] p-1">
          {sample.CHANNELS.map((c) => {
            const s = courses[c.id];
            const course = COURSE_META[c.id];
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={focus === c.id}
                aria-label={`${course.title}: ${num(s.followers)} enrolled students, ${values[c.id]} ${metaLabel.noun} today`}
                onPointerEnter={() => setFocus(c.id)}
                onPointerLeave={() => setFocus(null)}
                onFocus={() => setFocus(c.id)}
                onBlur={() => setFocus(null)}
                onClick={() => setFocus(focus === c.id ? null : c.id)}
                className={cn(
                  "flex h-[96px] min-w-0 cursor-pointer snap-start flex-col rounded-[10px] bg-card p-2 text-start ring-1 ring-transparent transition-shadow",
                  focus === c.id &&
                    "ring-foreground/15 shadow-[0_2px_8px_-4px_rgb(0_0_0/0.18)]",
                  focusRing,
                )}
              >
                <span className="flex items-center gap-1.5">
                  <span
                    className="grid size-[18px] shrink-0 place-items-center rounded-[5px]"
                    style={{
                      background: `color-mix(in oklch, ${SERIES[c.id]} 16%, var(--card))`,
                      color: SERIES[c.id],
                    }}
                  >
                    <Glyph name={c.id} className="size-3" />
                  </span>
                  <span className="text-[13px] leading-4 font-semibold tabular-nums">
                    {compact(s.followers)}
                  </span>
                </span>
                <span className="mt-1 flex items-center justify-between gap-1 text-[11px] leading-4 text-muted-foreground">
                  <span className="truncate">{course.code}</span>
                  <Delta value={s.change} short className="text-[10.5px]" />
                </span>
                <span className="mt-auto flex justify-between gap-2 border-t border-border/70 pt-1.5">
                  <span className="min-w-0">
                    <span className="block text-[11.5px] leading-4 font-medium tabular-nums">
                      {num(Math.round(s.comments * k))}
                    </span>
                    <span className="block text-[10px] leading-[14px] tracking-[-0.01em] text-muted-foreground">
                      Quizzes
                    </span>
                  </span>
                  <span className="min-w-0 text-end">
                    <span className="block text-[11.5px] leading-4 font-medium tabular-nums">
                      {num(Math.round(s.likes * k))}
                    </span>
                    <span className="block text-[10px] leading-[14px] text-muted-foreground">
                      Lessons
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

/* ---------------------------------- Velocity ---------------------------------- */

function EnrollmentVelocityCard({
  courses,
  k,
  now,
}: {
  courses: Record<Channel, ChannelStats>;
  k: number;
  now: Date;
}) {
  const [granularity, setGranularity] = useState<Granularity>("monthly");
  const [focus, setFocus] = useState<Channel | null>(null);

  const data = useMemo(
    () => sample.engagementSeries(granularity, now),
    [granularity, +now],
  );
  const total = sample.CHANNELS.reduce(
    (n, c) => n + courses[c.id].followers,
    0,
  );
  const format = (d: Date) =>
    granularity === "monthly"
      ? fmt(d, { month: "short" })
      : fmt(d, { month: "short", day: "numeric" });

  return (
    <Card
      aria-label="Student enrollments and progress"
      className="flex flex-col p-4 @4xl:h-[508px] gap-0"
    >
      <CardHeader title="Student Enrollments & Progress">
        <FilterSelect
          label="Granularity"
          value={granularity}
          onChange={setGranularity}
          icon={<Calendar className="size-4" aria-hidden />}
          options={[
            { id: "monthly", label: "Monthly" },
            { id: "weekly", label: "Weekly" },
          ]}
        />
      </CardHeader>

      <div className="mt-4 flex min-h-0 flex-1 flex-col gap-4 @3xl:flex-row @3xl:gap-0">
        <div className="flex shrink-0 flex-col @3xl:w-[250px] @3xl:border-e @3xl:border-border/80 @3xl:pe-4">
          <div className="border-b border-border/80 pb-4">
            <p className="text-[14px] leading-5 text-muted-foreground">
              Total Enrolled Students
            </p>
            <p className="mt-2 flex items-center gap-4">
              <span className="text-[36px] leading-[44px] font-semibold tracking-[-0.03em] tabular-nums">
                {num(total)}
              </span>
              <Delta value={sample.followersChange} className="mt-1.5" />
            </p>
          </div>

          <ul className="flex flex-col gap-4 pt-4">
            {sample.CHANNELS.map((c) => {
              const s = courses[c.id];
              const course = COURSE_META[c.id];
              const share = (s.followers / total) * 100;
              return (
                <li
                  key={c.id}
                  onPointerEnter={() => setFocus(c.id)}
                  onPointerLeave={() => setFocus(null)}
                  className="cursor-default"
                >
                  <p className="flex items-center gap-2 text-[14.5px] leading-5 font-medium">
                    <span
                      aria-hidden
                      className="size-[9px] shrink-0 rounded-[2px]"
                      style={{ background: SERIES[c.id] }}
                    />
                    <span className="truncate">{course.title}</span>
                    <span className="ms-auto text-[13px] font-normal text-muted-foreground tabular-nums">
                      {Math.round(share)}%
                    </span>
                  </p>
                  <span
                    aria-hidden
                    className="mt-1.5 block h-4 overflow-hidden rounded-[5px]"
                    style={{
                      backgroundImage: HATCH,
                      backgroundColor:
                        "color-mix(in oklch, var(--foreground) 3%, var(--card))",
                    }}
                  >
                    <span
                      className="block h-full rounded-[5px] transition-[width] duration-500 ease-out motion-reduce:transition-none"
                      style={{ width: `${share}%`, background: SERIES[c.id] }}
                    />
                  </span>
                  <p className="mt-2 flex gap-3 text-[11.5px] leading-4 text-muted-foreground">
                    {(
                      [
                        ["Lessons", s.likes],
                        ["Quizzes", s.comments],
                        ["Certs", s.shares],
                      ] as const
                    ).map(([label, v]) => (
                      <span key={label} className="whitespace-nowrap">
                        {label}{" "}
                        <span className="font-semibold text-foreground tabular-nums">
                          {compact(Math.round(v * k))}
                        </span>
                      </span>
                    ))}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>

        <LineChart
          key={granularity}
          data={data}
          format={format}
          label={`Lesson completions per course, ${granularity}`}
          highlight={focus}
          className="min-h-[300px] flex-1 pt-4 pb-2 @3xl:ps-4"
        />
      </div>
    </Card>
  );
}

/* ---------------------------------- Activity ---------------------------------- */

function StudyActivityCard({ k }: { k: number }) {
  const [metric, setMetric] = useState<ActivityMetric>("engagement");
  const [on, setOn] = useState<Channel[]>(["facebook", "x", "instagram"]);

  const raw = useMemo(() => sample.activity(metric), [metric]);
  const values = sample.SLOTS.map((_, s) =>
    sample.DAYS.map((_, d) =>
      Math.round(on.reduce((n, c) => n + raw[c][s][d], 0) * k),
    ),
  );

  let peak: [number, number] = [0, 0];
  values.forEach((row, s) =>
    row.forEach((v, d) => v > values[peak[0]][peak[1]] && (peak = [s, d])),
  );

  const slot = (s: number) =>
    `${hourLabel(sample.SLOTS[s])} – ${hourLabel((sample.SLOTS[s] + 3) % 24)}`;
  const noun = metric === "reach" ? "active students" : "lesson sessions";

  const toggle = (c: Channel) =>
    setOn(
      on.includes(c)
        ? on.length > 1
          ? on.filter((x) => x !== c)
          : on
        : [...on, c],
    );

  return (
    <Card
      aria-label="Peak study hours"
      className="flex flex-1 flex-col p-4 gap-0"
    >
      <CardHeader
        title="Peak Study Hours"
        sub={on.length ? `Peak: ${sample.DAYS[peak[1]]}, ${slot(peak[0])}` : ""}
      >
        <FilterSelect
          label="Study metric"
          value={metric}
          onChange={setMetric}
          options={[
            { id: "engagement", label: "Sessions" },
            { id: "reach", label: "Learners" },
          ]}
        />
      </CardHeader>

      <div
        role="group"
        aria-label="Courses"
        className="mt-4 flex flex-wrap justify-center gap-2"
      >
        {sample.CHANNELS.map((c) => {
          const active = on.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(c.id)}
              className={cn(
                "flex h-[22px] cursor-pointer items-center gap-1.5 rounded-[6px] border px-2 text-[12px] leading-4",
                active
                  ? "border-border/90 bg-card text-foreground/80"
                  : "border-dashed border-border text-muted-foreground/70",
                focusRing,
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-[2px] transition-opacity",
                  active ? "" : "opacity-30",
                )}
                style={{ background: SERIES[c.id] }}
              />
              {COURSE_META[c.id].code}
            </button>
          );
        })}
      </div>

      <Heatmap
        values={values}
        rows={sample.SLOTS.map((h) => hourLabel(h))}
        cols={sample.DAYS}
        describe={(s, d, v) =>
          `${sample.DAYS[d]}, ${slot(s)} · ${num(v)} ${noun}`
        }
        className="mt-4 min-h-[260px] flex-1"
      />
    </Card>
  );
}

/* ---------------------------------- Cohorts ---------------------------------- */

function LearnerTrackCard({ period }: { period: Period }) {
  const [courseFilter, setCourseFilter] = useState<Channel | "all">("all");
  const [active, setActive] = useState<number | null>(null);

  const bands = sample.ages[courseFilter];
  const colors = [OTHERS, SERIES.facebook, SERIES.x, SERIES.instagram];
  const legend = [2, 3, 1, 0];

  return (
    <Card
      aria-label="Enrollment by learner track"
      className="flex flex-col p-4 gap-0"
    >
      <CardHeader
        title="Enrollment by Track"
        sub={sample.PERIODS.find((p) => p.id === period)!.label}
      >
        <FilterSelect
          label="Course filter"
          value={courseFilter}
          onChange={(v) => {
            setCourseFilter(v);
            setActive(null);
          }}
          options={[
            { id: "all" as const, label: "All Courses" },
            ...sample.CHANNELS.map((c) => ({
              id: c.id,
              label: COURSE_META[c.id].code,
            })),
          ]}
        />
      </CardHeader>

      <Pie
        slices={bands.map((b, i) => ({
          label: COHORT_LABELS[i] ?? b.label,
          share: b.share,
          color: colors[i],
        }))}
        size={227}
        active={active}
        onActive={setActive}
        className="mx-auto mt-4"
      />

      <ul className="mt-4 grid grid-cols-4 gap-1">
        {legend.map((i) => {
          const label = COHORT_LABELS[i] ?? bands[i].label;
          return (
            <li key={label}>
              <button
                type="button"
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                aria-label={`${label}: ${bands[i].share}%`}
                className={cn(
                  "flex w-full cursor-default flex-col items-center gap-1 rounded-[6px] py-0.5 transition-opacity",
                  active !== null && active !== i && "opacity-45",
                  focusRing,
                )}
              >
                <span
                  aria-hidden
                  className="size-3 rounded-full"
                  style={{ background: colors[i] }}
                />
                <span className="truncate text-[12px] leading-4 text-foreground/75">
                  {label}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/* ------------------------------ Course Breakdown ------------------------------ */

type BreakdownMode = "enrollments" | "completions";

function CourseBreakdownCard({
  courses,
  period,
  k,
  now,
}: {
  courses: Record<Channel, ChannelStats>;
  period: Period;
  k: number;
  now: Date;
}) {
  const [mode, setMode] = useState<BreakdownMode>("enrollments");
  const [selected, setSelected] = useState<Channel | null>(null);

  const rows = useMemo(() => {
    const series = sample.engagementSeries("weekly", now);
    const latest = series[series.length - 1]?.values;
    const prev = series[series.length - 2]?.values ?? latest;

    return sample.CHANNELS.map((c) => {
      const s = courses[c.id];
      const meta = COURSE_META[c.id];
      const enrolled = s.followers;
      const lessonsCompleted = Math.round(s.likes * k);
      const quizzesPassed = Math.round(s.comments * k);
      const certificates = Math.round(s.shares * k);
      const completionRate = Math.min(
        100,
        Math.max(12, Math.round((s.shares / Math.max(1, s.likes)) * 1000)),
      );
      const weeklyDelta =
        latest && prev
          ? Number(((latest[c.id] ?? 0) - (prev[c.id] ?? 0)).toFixed(0))
          : 0;

      return {
        id: c.id,
        meta,
        stats: s,
        enrolled,
        lessonsCompleted,
        quizzesPassed,
        certificates,
        completionRate,
        weeklyDelta,
      };
    }).sort((a, b) =>
      mode === "enrollments"
        ? b.enrolled - a.enrolled
        : b.completionRate - a.completionRate,
    );
  }, [courses, k, mode, +now]);

  const maxVal = Math.max(
    1,
    ...rows.map((r) =>
      mode === "enrollments" ? r.enrolled : r.completionRate,
    ),
  );

  return (
    <Card
      aria-label="Course-wise student enrollments"
      className="flex flex-col p-4 gap-0"
    >
      <CardHeader
        title="Course-Wise Enrollments"
        sub={sample.PERIODS.find((p) => p.id === period)!.label}
      >
        <FilterSelect
          label="Sort courses by"
          value={mode}
          onChange={setMode}
          options={[
            { id: "enrollments", label: "Enrollments" },
            { id: "completions", label: "Completion %" },
          ]}
        />
      </CardHeader>

      <ul className="mt-4 flex flex-1 flex-col justify-between gap-4">
        {rows.map((r) => {
          const isSelected = selected === r.id;
          const barPct = Math.min(
            100,
            Math.round(
              ((mode === "enrollments" ? r.enrolled : r.completionRate) /
                maxVal) *
                100,
            ),
          );

          return (
            <li key={r.id}>
              <button
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelected(isSelected ? null : r.id)}
                className={cn(
                  "w-full cursor-pointer rounded-[10px] border p-3 text-start transition-colors",
                  isSelected
                    ? "border-foreground/20 bg-muted/70"
                    : "border-border/70 bg-card hover:bg-muted/40",
                  focusRing,
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="grid size-6 shrink-0 place-items-center rounded-[6px]"
                      style={{
                        background: `color-mix(in oklch, ${SERIES[r.id]} 16%, var(--card))`,
                        color: SERIES[r.id],
                      }}
                    >
                      <Glyph name={r.id} className="size-3.5" />
                    </span>
                    <span className="truncate text-[13.5px] font-medium">
                      {r.meta.title}
                    </span>
                    <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
                      {r.meta.code}
                    </span>
                  </span>

                  <span className="shrink-0 text-[13.5px] font-semibold tabular-nums">
                    {mode === "enrollments"
                      ? `${num(r.enrolled)} students`
                      : `${r.completionRate}%`}
                  </span>
                </div>

                <div
                  aria-hidden
                  className="mt-2 h-2 overflow-hidden rounded-full bg-muted"
                >
                  <div
                    className="h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${barPct}%`,
                      background: SERIES[r.id],
                    }}
                  />
                </div>

                <div className="mt-2 flex items-center justify-between gap-2 text-[11.5px] text-muted-foreground tabular-nums">
                  <span>
                    Lessons {compact(r.lessonsCompleted)} · Quizzes{" "}
                    {compact(r.quizzesPassed)} · Certs {compact(r.certificates)}
                  </span>
                  <Delta value={r.stats.change} short />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
