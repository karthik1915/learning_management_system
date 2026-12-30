import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "#/lib/utils";

import {
  rightSheetActions,
  useRightSheetSelector,
} from "#/context/right-sheet.tsx";

import type { RightSheetSize } from "#/context/right-sheet.tsx";

const SIZE_CLASSES: Record<RightSheetSize, string> = {
  sm: "data-[side=right]:sm:max-w-md",
  md: "data-[side=right]:sm:max-w-lg",
  lg: "data-[side=right]:sm:max-w-2xl",
  xl: "data-[side=right]:sm:max-w-[64rem]",
  full: "data-[side=right]:sm:max-w-[90vw]",
};

export function GlobalRightSheet() {
  const open = useRightSheetSelector((s) => s.open);
  const title = useRightSheetSelector((s) => s.title);
  const description = useRightSheetSelector((s) => s.description);
  const body = useRightSheetSelector((s) => s.body);
  const size = useRightSheetSelector((s) => s.size);

  return (
    <Sheet open={open} onOpenChange={rightSheetActions.setOpen}>
      <SheetContent
        side="right"
        className={cn(
          "flex w-full flex-col gap-0 overflow-hidden p-0",
          SIZE_CLASSES[size],
        )}
      >
        <SheetHeader className="shrink-0 border-b border-border p-4 text-left">
          <SheetTitle className="text-lg font-semibold">{title}</SheetTitle>
          {description ? (
            <SheetDescription className="text-sm text-muted-foreground">
              {description}
            </SheetDescription>
          ) : null}
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto p-4">{body}</div>
      </SheetContent>
    </Sheet>
  );
}
