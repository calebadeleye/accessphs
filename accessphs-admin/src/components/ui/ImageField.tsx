'use client'

import { useRef, useState, useTransition } from 'react'
import { ImageUp, Loader2 } from 'lucide-react'
import { uploadImage } from '@/app/(app)/content/actions'

/** A URL input with an "Upload" button that stores the image via the API and fills in its URL. */
export function ImageField({ id, name, defaultValue, label }: { id: string; name: string; defaultValue?: string | null; label: string }) {
  const [url, setUrl] = useState(defaultValue ?? '')
  const [error, setError] = useState<string | null>(null)
  const [pending, start] = useTransition()
  const file = useRef<HTMLInputElement>(null)

  return (
    <div>
      <label className="label" htmlFor={id}>
        {label}
      </label>
      <div className="flex gap-2">
        <input id={id} name={name} className="field" type="url" value={url} onChange={e => setUrl(e.target.value)} placeholder="https://…" />
        <button type="button" className="btn btn-secondary shrink-0" disabled={pending} onClick={() => file.current?.click()}>
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ImageUp className="size-4" aria-hidden />}
          Upload
        </button>
        <input
          ref={file}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-label={`Upload ${label}`}
          onChange={e => {
            const f = e.target.files?.[0]
            if (!f) return
            const fd = new FormData()
            fd.set('file', f)
            setError(null)
            start(async () => {
              const res = await uploadImage(fd)
              if (res.ok) setUrl(res.url)
              else setError(res.message)
            })
            e.target.value = ''
          }}
        />
      </div>
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary CMS URLs; a preview only
        <img src={url} alt="" className="mt-2 h-20 w-20 rounded-lg border border-line object-cover" />
      ) : null}
      {error ? <p className="mt-1 text-xs font-medium text-alert">{error}</p> : null}
    </div>
  )
}
