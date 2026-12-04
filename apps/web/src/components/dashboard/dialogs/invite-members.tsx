import { useState } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '#/components/ui/button.tsx'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '#/components/ui/dialog.tsx'
import { Field, FieldLabel } from '#/components/ui/field.tsx'
import { Input } from '#/components/ui/input.tsx'
import {
  NativeSelect,
  NativeSelectOption,
} from '#/components/ui/native-select.tsx'

export type MemberRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'

export type InviteMemberValues = {
  email: string
  role: MemberRole
  name?: string
}

interface InviteMembersProps {
  onInviteMember?: (values: InviteMemberValues) => Promise<void> | void
}

function InviteMembers({ onInviteMember }: InviteMembersProps) {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const resetForm = () => {
    setEmail('')
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const trimmedEmail = email.trim()
    if (!trimmedEmail || isSubmitting) return

    const formData = new FormData(e.currentTarget)
    const rawName = String(formData.get('name') ?? '').trim()
    const values: InviteMemberValues = {
      email: trimmedEmail,
      role: String(formData.get('role') ?? 'STUDENT') as MemberRole,
      ...(rawName ? { name: rawName } : {}),
    }

    setIsSubmitting(true)
    try {
      await onInviteMember?.(values)
      setOpen(false)
      resetForm()
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen)
        if (!nextOpen) resetForm()
      }}
    >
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
              <Input
                id="invite-name"
                name="name"
                type="text"
                defaultValue=""
                placeholder="Alex Rivera"
              />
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
        </form>

        <DialogFooter className="border-t border-border pt-4">
          <DialogClose render={<Button variant="outline">Cancel</Button>} />
          <Button
            type="submit"
            form="invite-member-form"
            disabled={isSubmitting || !email.trim()}
          >
            {isSubmitting ? 'Sending...' : 'Send Invite'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default InviteMembers
