import type { ComponentProps, ReactNode } from 'react'

const control =
  'w-full rounded-2xl border border-line bg-white/80 px-4 text-base text-ink placeholder:text-muted/70 shadow-[0_1px_0_rgb(255_255_255)_inset] transition-colors focus:border-ink focus:bg-white focus:outline-none aria-[invalid=true]:border-alert'

export function Field({
  label,
  name,
  error,
  hint,
  optional,
  children
}: {
  label: string
  name: string
  error?: string
  hint?: string
  optional?: boolean
  children: ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-semibold text-ink">
        {label} {optional && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${name}-error`} className="text-sm font-medium text-alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="text-sm text-muted">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

function describedBy(name: string, error?: string, hint?: string) {
  return error ? `${name}-error` : hint ? `${name}-hint` : undefined
}

export function Input({ name, error, hint, className = '', ...rest }: ComponentProps<'input'> & { name: string; error?: string; hint?: string }) {
  return (
    <input
      id={name}
      name={name}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(name, error, hint)}
      className={`${control} h-13 ${className}`}
      {...rest}
    />
  )
}

export function Textarea({ name, error, hint, className = '', ...rest }: ComponentProps<'textarea'> & { name: string; error?: string; hint?: string }) {
  return (
    <textarea
      id={name}
      name={name}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(name, error, hint)}
      className={`${control} min-h-32 py-3 ${className}`}
      {...rest}
    />
  )
}

export function Select({
  name,
  error,
  options,
  placeholder,
  className = '',
  ...rest
}: ComponentProps<'select'> & { name: string; error?: string; options: string[]; placeholder: string }) {
  return (
    <select
      id={name}
      name={name}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(name, error)}
      className={`${control} h-13 appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%230d1e66' stroke-width='2'%3E%3Cpath d='m4 6 4 4 4-4'/%3E%3C/svg%3E")] bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10 ${className}`}
      {...rest}
    >
      <option value="">{placeholder}</option>
      {options.map(o => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  )
}

export function Checkbox({ name, error, children, ...rest }: ComponentProps<'input'> & { name: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-soft">
        <input
          type="checkbox"
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${name}-error` : undefined}
          className="mt-0.5 size-5 shrink-0 cursor-pointer rounded-md border-line accent-[#0d1e66]"
          {...rest}
        />
        <span>{children}</span>
      </label>
      {error ? (
        <p id={`${name}-error`} className="mt-2 text-sm font-medium text-alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Invisible to people, tempting to bots. Any value means the submission is dropped. */
/**
 * Bot trap: real people never see or fill it. It has no label or name that browsers or password
 * managers associate with personal details, so autofill leaves it alone (a field called "company
 * website" was being autofilled, which silently discarded real submissions).
 */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <input type="text" name="hp_field_x9" tabIndex={-1} autoComplete="off" data-1p-ignore data-lpignore="true" data-form-type="other" defaultValue="" />
    </div>
  )
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <div role="alert" className="rounded-2xl border border-alert/25 bg-alert-wash px-4 py-3 text-sm font-medium text-alert">
      {message}
    </div>
  )
}
