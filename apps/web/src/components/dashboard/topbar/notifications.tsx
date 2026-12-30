import { useMemo, useState } from "react";
import { Bell, CheckCheck, Clock, ExternalLink } from "lucide-react";
import { rightSheetActions } from "#/context/right-sheet.tsx";
import { Badge } from "#/components/ui/badge.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Separator } from "#/components/ui/separator.tsx";

export type NotificationItem = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  unread: boolean;
  category?: "course" | "quiz" | "system";
  href?: string;
};

const PLACEHOLDER_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-1",
    title: "New lesson published",
    description: "“PostgreSQL Pooling & Locks” is now live in Backend Systems.",
    timestamp: "12m ago",
    unread: true,
    category: "course",
  },
  {
    id: "notif-2",
    title: "Quiz attempt recorded",
    description: "You solved the RLS Checkpoint quiz on your second try.",
    timestamp: "2h ago",
    unread: true,
    category: "quiz",
  },
  {
    id: "notif-3",
    title: "Daily challenge ready",
    description: "Today’s warm-up question is waiting on your dashboard.",
    timestamp: "Yesterday",
    unread: false,
    category: "system",
  },
];

function NotificationsSheetBody({
  items,
  onMarkRead,
  onMarkAllRead,
}: {
  items: NotificationItem[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  const unreadCount = useMemo(
    () => items.filter((item) => item.unread).length,
    [items],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-muted-foreground">
            Recent activity
          </span>
          {unreadCount > 0 && (
            <Badge variant="secondary" className="font-mono text-xs">
              {unreadCount} new
            </Badge>
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={unreadCount === 0}
          onClick={onMarkAllRead}
          className="h-7 gap-1.5 text-xs"
        >
          <CheckCheck className="size-3.5" />
          Mark all read
        </Button>
      </div>

      <Separator />

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
          <Bell className="size-6 text-muted-foreground/60" />
          <p className="text-sm font-medium">All caught up</p>
          <p className="text-xs text-muted-foreground">
            No notifications to show right now.
          </p>
        </div>
      ) : (
        <ul className="-mx-4 divide-y divide-border">
          {items.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onMarkRead(item.id)}
                className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/60 ${
                  item.unread ? "bg-muted/30" : ""
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-1.5 size-2 shrink-0 rounded-full ${
                    item.unread ? "bg-primary" : "bg-transparent"
                  }`}
                />

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p
                      className={`text-sm leading-snug ${
                        item.unread ? "font-semibold" : "font-medium"
                      }`}
                    >
                      {item.title}
                    </p>
                    {item.category && (
                      <Badge
                        variant="outline"
                        className="shrink-0 text-[10px] uppercase"
                      >
                        {item.category}
                      </Badge>
                    )}
                  </div>

                  <p className="line-clamp-2 text-xs text-muted-foreground">
                    {item.description}
                  </p>

                  <div className="flex items-center gap-2 pt-0.5 text-[11px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="size-3" />
                      {item.timestamp}
                    </span>
                    {item.href && (
                      <span className="inline-flex items-center gap-0.5 text-foreground/80">
                        Open <ExternalLink className="size-2.5" />
                      </span>
                    )}
                  </div>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export interface NotificationsTriggerProps {
  items?: NotificationItem[];
  onMarkAllRead?: () => void;
  onSelectNotification?: (item: NotificationItem) => void;
}

export function NotificationsTrigger({
  items: initialItems = PLACEHOLDER_NOTIFICATIONS,
  onMarkAllRead,
  onSelectNotification,
}: NotificationsTriggerProps) {
  const [items, setItems] = useState<NotificationItem[]>(initialItems);

  const unreadCount = useMemo(
    () => items.filter((item) => item.unread).length,
    [items],
  );

  const openNotificationsSheet = (currentItems: NotificationItem[]) => {
    rightSheetActions.open({
      title: "Notifications",
      description: "Placeholder alerts — replace with your live feed later.",
      size: "sm",
      body: (
        <NotificationsSheetBody
          items={currentItems}
          onMarkRead={(id) => {
            setItems((prev) => {
              const next = prev.map((item) =>
                item.id === id ? { ...item, unread: false } : item,
              );
              openNotificationsSheet(next);
              return next;
            });
            const target = currentItems.find((item) => item.id === id);
            if (target) onSelectNotification?.(target);
          }}
          onMarkAllRead={() => {
            setItems((prev) => {
              const next = prev.map((item) => ({ ...item, unread: false }));
              openNotificationsSheet(next);
              return next;
            });
            onMarkAllRead?.();
          }}
        />
      ),
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={
        unreadCount > 0
          ? `Notifications (${unreadCount} unread)`
          : "Notifications"
      }
      onClick={() => openNotificationsSheet(items)}
      className="relative"
    >
      <Bell className="size-4" />
      {unreadCount > 0 && (
        <Badge
          variant="destructive"
          className="pointer-events-none absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full px-1 font-mono text-[10px] leading-none"
        >
          {unreadCount > 99 ? "99+" : unreadCount}
        </Badge>
      )}
    </Button>
  );
}
