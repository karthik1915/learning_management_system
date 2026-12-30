import * as React from "react";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "#/components/ui/avatar.tsx";

export interface AvatarStackItem {
  id: string;
  displayName: string | null | undefined;
  avatarUrl?: string | null;
}

export interface AvatarStackProps extends Omit<
  React.ComponentProps<"button">,
  "children"
> {
  items: AvatarStackItem[];
  max?: number;
  totalCount?: number;
  overlap?: number;
}

function getInitials(displayName: string | null | undefined): string {
  if (!displayName) return "?";
  const parts = displayName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AvatarStack({
  items,
  max = 4,
  totalCount,
  overlap = 8,
  type = "button",
  ...props
}: AvatarStackProps) {
  const safeMax = Math.max(0, max);
  const visibleItems = items.slice(0, safeMax);
  const effectiveTotal = totalCount ?? items.length;
  const overflowCount = Math.max(0, effectiveTotal - visibleItems.length);

  return (
    <button
      type={type}
      {...props}
      style={{
        display: "inline-flex",
        flexDirection: "row",
        alignItems: "center",
        ...props.style,
      }}
      className="cursor-pointer"
    >
      {visibleItems.map((item, index) => {
        const label = item.displayName?.trim() || "Member";

        return (
          <Avatar
            key={item.id}
            style={{
              marginLeft: index === 0 ? 0 : -overlap,
              position: "relative",
              zIndex: index + 1,
            }}
          >
            {item.avatarUrl ? (
              <AvatarImage src={item.avatarUrl} alt={label} />
            ) : null}
            <AvatarFallback>{getInitials(item.displayName)}</AvatarFallback>
          </Avatar>
        );
      })}

      {overflowCount > 0 ? (
        <Avatar
          style={{
            marginLeft: visibleItems.length === 0 ? 0 : -overlap,
            position: "relative",
            zIndex: visibleItems.length + 1,
          }}
        >
          <AvatarFallback>+{overflowCount}</AvatarFallback>
        </Avatar>
      ) : null}
    </button>
  );
}
