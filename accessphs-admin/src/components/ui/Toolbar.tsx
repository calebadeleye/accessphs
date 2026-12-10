import Link from 'next/link'
import { Search } from 'lucide-react'
import { withBase } from '@/lib/paths'

type Params = Record<string, string | string[] | undefined>

/** Builds a list URL keeping current filters, with overrides; `page` resets unless given. */
export function hrefWith(base: string, params: Params, overrides: Record<string, string | number | undefined>) {
  const q = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (typeof v === 'string' && v && k !== 'page') q.set(k, v)
  for (const [k, v] of Object.entries(overrides)) {
    if (v === undefined || v === '') q.delete(k)
    else q.set(k, String(v))
  }
  const s = q.toString()
  return s ? `${base}?${s}` : base
}

/** Search box plus status tabs. Tab values are sent as-is (use 'all' when the API defaults to a filter). A plain GET form: works before hydration and keeps URLs shareable. */
export function Toolbar({
  base,
  params,
  placeholder = 'Search',
  tabs,
  tabKey = 'status',
  defaultTab = ''
}: {
  base: string
  params: Params
  placeholder?: string
  tabs?: [string, string][]
  tabKey?: string
  defaultTab?: string
}) {
  const current = typeof params[tabKey] === 'string' ? (params[tabKey] as string) : defaultTab
  return (
    <div className="flex flex-col gap-3 border-b border-line p-4 md:flex-row md:items-center md:justify-between">
      {tabs ? (
        <nav aria-label="Filter" className="-mx-1 flex gap-1 overflow-x-auto">
          {tabs.map(([value, label]) => (
            <Link
              key={value}
              href={hrefWith(base, params, { [tabKey]: value === defaultTab ? undefined : value })}
              aria-current={current === value ? 'page' : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${current === value ? 'bg-navy text-white' : 'text-ink-soft hover:bg-hover'}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      ) : (
        <span />
      )}
      <form action={withBase(base)} role="search" className="relative md:w-72">
        {Object.entries(params).map(([k, v]) =>
          typeof v === 'string' && v && k !== 'q' && k !== 'page' ? <input key={k} type="hidden" name={k} value={v} /> : null
        )}
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          name="q"
          defaultValue={typeof params.q === 'string' ? params.q : ''}
          placeholder={placeholder}
          aria-label={placeholder}
          className="field pl-9"
        />
      </form>
    </div>
  )
}

export function Pagination({ base, params, meta }: { base: string; params: Params; meta: { page: number; lastPage: number; total: number; perPage: number } }) {
  if (meta.total === 0) return null
  const from = (meta.page - 1) * meta.perPage + 1
  const to = Math.min(meta.total, meta.page * meta.perPage)
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm text-muted">
      <span>
        {from}–{to} of {meta.total}
      </span>
      <div className="flex gap-2">
        {meta.page > 1 ? (
          <Link className="btn btn-secondary btn-sm" href={hrefWith(base, params, { page: meta.page - 1 })}>
            Previous
          </Link>
        ) : null}
        {meta.page < meta.lastPage ? (
          <Link className="btn btn-secondary btn-sm" href={hrefWith(base, params, { page: meta.page + 1 })}>
            Next
          </Link>
        ) : null}
      </div>
    </div>
  )
}
