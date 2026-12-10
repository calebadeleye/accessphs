import { apiFile } from '@/lib/api'

/** Streams the CV through this server so the staff token never reaches the browser. */
export async function GET(_req: Request, { params }: RouteContext<'/applications/[id]/cv'>) {
  const { id } = await params
  const res = await apiFile(`/applications/${encodeURIComponent(id)}/cv`)
  if (!res.ok) return new Response(res.status === 403 ? 'You do not have access to CVs.' : 'CV not found.', { status: res.status })
  const headers = new Headers({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' })
  for (const h of ['content-type', 'content-disposition', 'content-length']) {
    const v = res.headers.get(h)
    if (v) headers.set(h, v)
  }
  return new Response(res.body, { headers })
}
