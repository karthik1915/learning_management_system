import { Link, type LinkProps } from "@tanstack/react-router";
import { cn } from "#/lib/utils";

const baseClass =
  "inline-flex w-full items-center justify-start gap-2.5 rounded-lg px-3 py-2 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:shrink-0 text-sm";

export interface SidebarLinkProps extends LinkProps {
  className?: string;
  exact?: boolean;
}

export function SidebarLink({
  className,
  exact = false,
  ...props
}: SidebarLinkProps) {
  return (
    <Link
      preload="intent"
      activeOptions={{ exact, includeSearch: false }}
      className={cn(
        baseClass,
        "text-muted-foreground hover:bg-accent hover:text-foreground",
        className,
      )}
      activeProps={{
        className:
          "bg-primary text-primary-foreground shadow-xs hover:bg-primary hover:text-primary-foreground",
      }}
      {...props}
    />
  );
}

export default SidebarLink;
