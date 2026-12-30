import { type ComponentProps, Suspense, lazy } from "react";

import { SquareIcon } from "lucide-react";

import {
  type IconLibraryName,
  useIconLibrary,
} from "@/components/editor/icon-library-store";
import { IconLucide } from "@/components/editor/icons/icon-lucide";

// Markers for the shadcn CLI: when this registry is installed, every
// <IconPlaceholder /> is rewritten to the icon of the consumer's
// `iconLibrary` (components.json) and this import is removed. Locally it
// renders the icon of the library picked in the site header (live preview).
type IconPlaceholderProps = {
  [K in IconLibraryName]?: string;
} & Omit<
  ComponentProps<"svg">,
  "ref" | "children" | "width" | "height" | "strokeWidth"
>;

export function IconPlaceholder({
  lucide,
  tabler,
  ...props
}: IconPlaceholderProps) {
  const iconLibrary = useIconLibrary();
  const names = { lucide, tabler };
  const name = names[iconLibrary];

  if (!name) {
    return null;
  }

  return (
    <Suspense fallback={<SquareIcon {...props} />}>
      {iconLibrary === "lucide" && <IconLucide name={name} {...props} />}
    </Suspense>
  );
}
