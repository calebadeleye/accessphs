'use client'

import { useEffect, useState, useTransition } from 'react'
import { Users } from 'lucide-react'
import type { Audience, ContactList } from '@/lib/types'
import { countAudience } from './actions'

const SOURCES = [
  ['website', 'Signed up on the website'],
  ['import', 'Imported'],
  ['manual', 'Added by staff']
] as const

/** Lists and tags combine with OR; the source filter then narrows that group. The count updates as you choose. */
export function AudiencePicker({ initial, lists, tags }: { initial: Audience; lists: ContactList[]; tags: string[] }) {
  const [a, setA] = useState<Audience>(initial)
  const [count, setCount] = useState<number | null>(null)
  const [pending, start] = useTransition()

  useEffect(() => {
    const t = setTimeout(() => start(async () => setCount(await countAudience(a))), 250)
    return () => clearTimeout(t)
  }, [a])

  const toggle = <K extends 'lists' | 'tags' | 'sources'>(key: K, value: Audience[K][number]) =>
    setA(prev => {
      const cur = prev[key] as Audience[K][number][]
      return { ...prev, [key]: cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value] }
    })

  return (
    <div className="grid gap-5">
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" name="audience_all" checked={a.all} onChange={e => setA({ ...a, all: e.target.checked })} className="size-4 accent-navy" />
        Everyone who is subscribed
      </label>
      {!a.all ? (
        <div className="grid gap-5 md:grid-cols-2">
          <fieldset>
            <legend className="label">Lists</legend>
            {lists.length ? (
              <div className="grid gap-1.5">
                {lists.map(l => (
                  <label key={l.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" name="lists" value={l.id} checked={a.lists.includes(l.id)} onChange={() => toggle('lists', l.id)} className="size-4 accent-navy" />
                    {l.name} <span className="text-muted">({l.subscribed_count})</span>
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No lists yet. Create them under Contacts.</p>
            )}
          </fieldset>
          <fieldset>
            <legend className="label">Tags</legend>
            {tags.length ? (
              <div className="flex flex-wrap gap-1.5">
                {tags.map(t => (
                  <label key={t} className={`cursor-pointer rounded-full border px-3 py-1 text-sm has-focus-visible:outline-2 ${a.tags.includes(t) ? 'border-navy bg-navy text-white' : 'border-line hover:bg-hover'}`}>
                    <input type="checkbox" name="tags" value={t} checked={a.tags.includes(t)} onChange={() => toggle('tags', t)} className="sr-only" />
                    {t}
                  </label>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted">No tags yet.</p>
            )}
          </fieldset>
        </div>
      ) : null}
      <fieldset>
        <legend className="label">Only contacts who… (optional)</legend>
        <div className="flex flex-wrap gap-x-5 gap-y-1.5">
          {SOURCES.map(([v, label]) => (
            <label key={v} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="sources" value={v} checked={a.sources.includes(v)} onChange={() => toggle('sources', v)} className="size-4 accent-navy" />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="flex items-center gap-2 rounded-xl bg-info-wash px-3 py-2.5 text-sm font-semibold text-navy" aria-live="polite">
        <Users className="size-4" aria-hidden />
        {pending || count === null ? 'Counting…' : count === 1 ? '1 subscribed contact' : `${count.toLocaleString()} subscribed contacts`}
        <span className="font-normal text-ink-soft">match. Unsubscribed people are never included.</span>
      </p>
    </div>
  )
}
