import type { ContactList } from '@/lib/types'

/** Tags and list checkboxes shared by the add and edit forms. */
export function ContactFields({ lists, tags = [], inLists = [], idPrefix }: { lists: ContactList[]; tags?: string[]; inLists?: number[]; idPrefix: string }) {
  return (
    <>
      <div>
        <label className="label" htmlFor={`${idPrefix}-tags`}>
          Tags
        </label>
        <input id={`${idPrefix}-tags`} name="tags" className="field" defaultValue={tags.join(', ')} placeholder="e.g. pharmacy, lagos" />
        <p className="mt-1 text-xs text-muted">Separate with commas. Used to choose who gets a campaign.</p>
      </div>
      {lists.length ? (
        <fieldset>
          <legend className="label">Lists</legend>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {lists.map(l => (
              <label key={l.id} className="flex items-center gap-2 text-sm">
                <input type="checkbox" name="lists" value={l.id} defaultChecked={inLists.includes(l.id)} className="size-4 accent-navy" />
                {l.name}
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}
    </>
  )
}
