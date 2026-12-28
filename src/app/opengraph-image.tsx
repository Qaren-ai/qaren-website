import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { ImageResponse } from 'next/og'

export const alt = 'Qaren does the admin. You make the decisions.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const FONT = 'node_modules/@fontsource/besley/files/besley-latin-500-normal.woff'

export default async function OpengraphImage() {
  const besley = await readFile(path.join(process.cwd(), FONT))

  return new ImageResponse(
    <div
      style={{
        background: '#2b4c7e',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        justifyContent: 'space-between',
        padding: 72,
        width: '100%',
      }}
    >
      <div style={{ alignItems: 'center', display: 'flex', fontSize: 44, gap: 20 }}>
        <svg width="56" height="56" viewBox="12 11 41 42" fill="none">
          <circle cx="31" cy="30" r="15" stroke="#ffffff" strokeWidth="6" />
          <path d="M37 37 49 49" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
        </svg>
        Qaren
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          fontSize: 82,
          letterSpacing: -3,
          lineHeight: 1.05,
        }}
      >
        <span>Qaren does the admin.</span>
        <span>You make the decisions.</span>
      </div>
      <div style={{ display: 'flex' }}>
        <div
          style={{
            background: '#ffcf24',
            color: '#16243a',
            display: 'flex',
            fontSize: 30,
            padding: '16px 28px',
          }}
        >
          AI workflow automation for law firms
        </div>
      </div>
    </div>,
    { ...size, fonts: [{ name: 'Besley', data: besley, weight: 500, style: 'normal' }] }
  )
}
