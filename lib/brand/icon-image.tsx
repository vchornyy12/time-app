import { ImageResponse } from 'next/og'

/** The clock mark from <Logo>, on the dark brand background, as a square PNG. */
export function brandIcon(size: number) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#181818' }}>
        <svg width={size * 0.72} height={size * 0.72} viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="10" stroke="#3ECF8E" strokeWidth="2" />
          <path d="M12 7v5l3 2" stroke="#3ECF8E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    ),
    { width: size, height: size }
  )
}
