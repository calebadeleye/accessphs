import { revalidateTag } from 'next/cache'
import { timingSafeEqual } from 'node:crypto'

/**
 * Called by the backend after a CMS change: POST { tags: ['news', 'news:my-slug'] }
 * with `Authorization: Bearer <SITE_REVALIDATE_SECRET>`. Expires those cached reads immediately,
 * so the edit shows on the next page view instead of after the cache lifetime.
 */
const TAG = /^[a-z-]+(:[a-z0-9-]+)?$/

function authorised(header: string | null) {
  const secret = process.env.SITE_REVALIDATE_SECRET
  if (!secret || !header?.startsWith('Bearer ')) return false
  const given = Buffer.from(header.slice(7))
  const expected = Buffer.from(secret)
  return given.length === expected.length && timingSafeEqual(given, expected)
}

export async function POST(request: Request) {
  if (!authorised(request.headers.get('authorization'))) {
    return Response.json({ message: 'Unauthorized' }, { status: 401 })
  }
  const body = (await request.json().catch(() => null)) as { tags?: unknown } | null
  const tags = Array.isArray(body?.tags) ? body.tags.filter((t): t is string => typeof t === 'string' && TAG.test(t)).slice(0, 50) : []
  if (!tags.length) return Response.json({ message: 'No valid tags' }, { status: 422 })

  for (const tag of tags) revalidateTag(tag, { expire: 0 })
  return Response.json({ revalidated: tags })
}
