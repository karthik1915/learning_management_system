import { UserPlus } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { useMutation } from "@tanstack/react-query";
import { Route as AuthenticatedRoute } from "#/routes/_authenticated.tsx";

import { Button } from "#/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/components/ui/dialog";
import { Input } from "#/components/ui/input";
import { Field, FieldLabel } from "#/components/ui/field";

import {
  NativeSelect,
  NativeSelectOption,
} from "#/components/ui/native-select";

import type { InviteItemType } from "@lms/contracts";
import { members } from "#/queries/members/index";
import { getContext } from "#/integrations/tanstack-query/root-provider";

function InviteMembers() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const { me } = AuthenticatedRoute.useRouteContext();

  const { queryClient } = getContext();
  const inviteMutation = useMutation(members.invites.add(queryClient));

  const resetForm = () => {
    setEmail("");
    setError(null);
    formRef.current?.reset();
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      resetForm();
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (inviteMutation.isPending) return;

    const formData = new FormData(e.currentTarget);
    const rawName = String(formData.get("name") ?? "").trim();

    const values: InviteItemType = {
      email: email.trim(),
      role: String(formData.get("role") ?? "STUDENT") as InviteItemType["role"],
      ...(rawName ? { name: rawName } : {}),
    };

    setError(null);

    try {
      await inviteMutation.mutateAsync({
        invites: [values],
        invitedBy: me.member.id,
      });
      handleOpenChange(false);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to send invitation. Please try again.",
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button>
            <UserPlus className="size-4" />
            Invite Member
          </Button>
        }
      />

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Workspace Member</DialogTitle>
          <DialogDescription>
            Send an invitation by email and assign their role in the workspace.
          </DialogDescription>
        </DialogHeader>

        <form
          ref={formRef}
          id="invite-member-form"
          onSubmit={handleSubmit}
          className="space-y-4 py-2"
        >
          <Field>
            <FieldLabel htmlFor="invite-email">Email Address</FieldLabel>
            <Input
              id="invite-email"
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="teammate@company.com"
              autoFocus
            />
          </Field>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="invite-name">Name (Optional)</FieldLabel>
              <Input id="invite-name" name="name" placeholder="Alex Rivera" />
            </Field>

            <Field>
              <FieldLabel htmlFor="invite-role">Role</FieldLabel>
              <NativeSelect id="invite-role" name="role" defaultValue="STUDENT">
                <NativeSelectOption value="STUDENT">Student</NativeSelectOption>
                <NativeSelectOption value="INSTRUCTOR">
                  Instructor
                </NativeSelectOption>
                <NativeSelectOption value="ADMIN">Admin</NativeSelectOption>
              </NativeSelect>
            </Field>
          </div>

          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
        </form>

        <DialogFooter className="border-t border-border pt-4">
          <DialogClose
            render={
              <Button variant="outline" disabled={inviteMutation.isPending}>
                Cancel
              </Button>
            }
          />
          <Button
            type="submit"
            form="invite-member-form"
            disabled={inviteMutation.isPending || !email.trim()}
          >
            {inviteMutation.isPending ? "Sending..." : "Send Invite"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default InviteMembers;
