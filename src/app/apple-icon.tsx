import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ background: '#2b4c7e', display: 'flex', height: '100%', width: '100%' }}>
      <svg width="180" height="180" viewBox="0 0 64 64" fill="none">
        <circle cx="31" cy="30" r="15" stroke="#ffffff" strokeWidth="6" />
        <path d="M37 37 49 49" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </div>,
    size
  )
}
