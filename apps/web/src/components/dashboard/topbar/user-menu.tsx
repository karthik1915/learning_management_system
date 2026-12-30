import { Link } from "@tanstack/react-router";
import { Building2, CreditCard, LogOut, Settings, User } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu.tsx";

import { authClient } from "#/lib/auth-client.ts";
import {
  Avatar,
  AvatarImage,
  AvatarFallback,
} from "#/components/ui/avatar.tsx";

export interface UserMenuUser {
  name: string;
  email: string;
  avatarUrl?: string | null;
  role?: string | null;
}

interface UserMenuProps {
  user: UserMenuUser;
  onSignOut?: () => Promise<void> | void;
  className?: string;
}

function getInitials(name: string) {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "U"
  );
}

export function UserMenu({ user }: UserMenuProps) {
  const initials = getInitials(user.name);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Avatar>
            <AvatarImage />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        }
      />

      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <div className="font-normal p-1 text-sm">
            <div className="flex flex-col space-y-1">
              <p className="truncate font-medium leading-none">{user.name}</p>
              <p className="truncate  text-muted-foreground">{user.email}</p>
              {user.role && (
                <p className="pt-0.5  font-medium text-primary">{user.role}</p>
              )}
            </div>
          </div>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem render={<Link to="/app/profile" />}>
            <User className="mr-2 size-4" />
            <span>Profile</span>
          </DropdownMenuItem>

          <DropdownMenuItem render={<Link to="/app/settings" />}>
            <Settings className="mr-2 size-4" />
            <span>Account Settings</span>
          </DropdownMenuItem>

          <DropdownMenuItem render={<Link to="/app/settings" />}>
            <Building2 className="mr-2 size-4" />
            <span>Workspace</span>
          </DropdownMenuItem>

          <DropdownMenuItem render={<Link to="/app/settings" />}>
            <CreditCard className="mr-2 size-4" />
            <span>Billing</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          variant="destructive"
          onClick={() => {
            authClient.signOut();
          }}
        >
          <LogOut className="mr-2 size-4" />
          <span>Sign out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
