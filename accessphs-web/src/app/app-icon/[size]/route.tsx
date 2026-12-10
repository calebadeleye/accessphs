import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/** Home-screen icon: the gold mark on navy, with room for Android's round mask. */
export async function GET(_req: Request, ctx: { params: Promise<{ size: string }> }) {
  const { size: raw } = await ctx.params
  const size = raw === '192' ? 192 : 512
  const logo = await readFile(join(process.cwd(), 'public/brand/logo-mark.png'))
  const src = `data:image/png;base64,${logo.toString('base64')}`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(150deg, #071236 0%, #0d1e66 60%, #142a86 100%)' }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain img only */}
        <img src={src} width={size * 0.5} height={size * 0.5 * (227 / 256)} alt="" />
      </div>
    ),
    { width: size, height: size }
  )
}

export function generateStaticParams() {
  return [{ size: '192' }, { size: '512' }]
}
