import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const alt = 'Access PHS: Digital health infrastructure for African healthcare'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function Image() {
  const logo = await readFile(join(process.cwd(), 'public/brand/logo-mark.png'))
  const src = `data:image/png;base64,${logo.toString('base64')}`
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'linear-gradient(135deg, #f8f9fc 0%, #edeff4 55%, #f6ecb8 100%)',
          color: '#10152b'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <img src={src} width={72} height={64} alt="" />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 40, fontWeight: 700 }}>Access PHS</span>
            <span style={{ fontSize: 22, color: '#5b6480' }}>Access Providence Healthcare Systems</span>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 76, fontWeight: 800, lineHeight: 1.02, letterSpacing: -2 }}>
          <span>Run your whole facility</span>
          <span style={{ color: '#0d1e66', borderBottom: '8px solid #eacd12', paddingBottom: 4 }}>on one record.</span>
        </div>
        <div style={{ display: 'flex', fontSize: 26, color: '#2b3554' }}>EMR · Pharmacy · Billing · Telemedicine · Lab</div>
      </div>
    ),
    size
  )
}
