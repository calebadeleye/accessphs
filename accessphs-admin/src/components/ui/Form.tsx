import { cloneElement, type ReactElement } from 'react'
import { FieldMessage } from './FormClient'

export { Form, Submit, useFormCtx } from './FormClient'

/** A labelled input wired to the form's API errors. Its single child gets id, name and aria wiring. */
export function Field({
  name,
  label,
  hint,
  children,
  className = ''
}: {
  name: string
  label: string
  hint?: string
  children: ReactElement<Record<string, unknown>>
  className?: string
}) {
  const id = `f-${name.replace(/[^a-z0-9_-]/gi, '-')}`
  return (
    <div className={className}>
      <label htmlFor={id} className="label">
        {label}
      </label>
      {cloneElement(children, { id, name, 'aria-describedby': `${hint ? `${id}-hint ` : ''}${id}-err` })}
      <FieldMessage id={id} name={name} hint={hint} />
    </div>
  )
}
