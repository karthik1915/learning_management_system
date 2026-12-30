import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Code2,
  ExternalLink,
  FileText,
  HelpCircle,
  PlayCircle,
} from "lucide-react";
import type { CourseLessonBlockDetail } from "@lms/types/courses";

export function RenderBlockContent({
  block,
}: {
  block: CourseLessonBlockDetail;
}) {
  switch (block.blockType) {
    case "TEXT":
      return block.bodyMarkdown?.trim() ? (
        <div className="prose prose-sm dark:prose-invert max-w-none text-foreground prose-headings:scroll-mt-4 prose-pre:rounded-xl prose-pre:border prose-pre:border-border">
          <Markdown remarkPlugins={[remarkGfm]}>{block.bodyMarkdown}</Markdown>
        </div>
      ) : (
        <p className="text-sm italic text-muted-foreground">
          No text content has been added to this block yet.
        </p>
      );

    case "VIDEO":
      return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5 text-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <PlayCircle className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate text-muted-foreground">
              {block.resourceUrl || "Video source not configured yet."}
            </span>
          </div>
          {block.durationSeconds != null && (
            <span className="font-mono text-xs text-muted-foreground">
              {Math.floor(block.durationSeconds / 60)}m{" "}
              {block.durationSeconds % 60}s
            </span>
          )}
        </div>
      );

    case "DOCUMENT":
      return (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-muted/30 p-3.5 text-sm">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate">
              {block.resourceName || block.resourceUrl || "Document attachment"}
            </span>
          </div>
          {block.resourceUrl && (
            <a
              href={block.resourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium underline underline-offset-4"
            >
              Open <ExternalLink className="size-3" />
            </a>
          )}
        </div>
      );

    case "LINK":
      return (
        <div className="space-y-1.5 text-sm">
          {block.resourceUrl ? (
            <a
              href={block.resourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-medium underline underline-offset-4"
            >
              {block.resourceUrl}
              <ExternalLink className="size-3.5" />
            </a>
          ) : (
            <span className="italic text-muted-foreground">
              No link URL set.
            </span>
          )}
          {block.bodyMarkdown?.trim() && (
            <p className="text-muted-foreground">{block.bodyMarkdown}</p>
          )}
        </div>
      );

    case "CODING":
      return (
        <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-border bg-muted/20 p-3.5 text-sm text-muted-foreground">
          <Code2 className="size-4 shrink-0" />
          <span>
            Coding challenge{" "}
            {block.refId ? (
              <code className="font-mono text-xs">{block.refId}</code>
            ) : (
              "pending assignment"
            )}
            .
          </span>
        </div>
      );

    case "QUIZ":
      return (
        <div className="flex items-center gap-2.5 rounded-xl border border-dashed border-border bg-muted/20 p-3.5 text-sm text-muted-foreground">
          <HelpCircle className="size-4 shrink-0" />
          <span>
            Quiz{" "}
            {block.refId ? (
              <code className="font-mono text-xs">{block.refId}</code>
            ) : (
              "pending assignment"
            )}
            .
          </span>
        </div>
      );
  }
}
