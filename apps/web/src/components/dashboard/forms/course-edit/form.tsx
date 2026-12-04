import { createFormHook } from '@tanstack/react-form'
import { fieldContext, formContext, useFieldContext } from './form-context'

import { Label } from '#/components/ui/label.tsx'
import { Input } from '#/components/ui/input.tsx'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '#/components/ui/select.tsx'
import { Field, FieldLabel } from '#/components/ui/field.tsx'
import { Checkbox } from '#/components/ui/checkbox.tsx'
import { Textarea } from '#/components/ui/textarea.tsx'
import { useFormContext } from '@base-ui/react/internals/form-context'
import { useState } from 'react'

export type CourseEditorFormValues = {
  title: string
  slug: string
  status: string
  level: string
  instructor: string
  deliveryMode: string
  estimatedMinutes: string
  thumbnailUrl: string
  isSequentialUnlock: boolean
  summary: string
  description: string
}

export const { useAppForm, withForm } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {
    TextField,
    SelectField,
    CheckBox,
    TextArea,
  },
  formComponents: {},
})

function TextField({ label }: { label: string }) {
  const field = useFieldContext<string>()
  return (
    <Field data-invalid={!field.state.meta.isValid} className="space-y-1">
      <Label className="ml-1">{label}</Label>
      <Input
        onChange={(e) => field.handleChange(e.target.value)}
        value={field.state.value}
      />
    </Field>
  )
}

function SelectField({
  label,
  items,
}: {
  label: string
  items: { label: string; value: string }[]
}) {
  const field = useFieldContext<string>()

  return (
    <Field data-invalid={!field.state.meta.isValid}>
      <Label className="ml-1">{label}</Label>
      <Select>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder={field.state.value} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </Field>
  )
}

function CheckBox({ label }: { label: string }) {
  const field = useFieldContext<boolean>()

  return (
    <Field orientation="horizontal">
      <Checkbox
        id={field.name}
        name={field.name}
        checked={Boolean(field.state.value)}
        onBlur={field.handleBlur}
        onCheckedChange={(val) => field.handleChange(val === true)}
      />
      <Label htmlFor={field.name} className="cursor-pointer font-normal">
        {label}
      </Label>
    </Field>
  )
}

function TextArea({
  label,
  placeholder,
}: {
  label: string
  placeholder: string
}) {
  const field = useFieldContext<string>()

  return (
    <Field>
      <Label>{label}</Label>
      <Textarea placeholder={placeholder} value={field.state.value} />
    </Field>
  )
}
