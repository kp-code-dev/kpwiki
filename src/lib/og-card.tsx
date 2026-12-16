import { ImageResponse } from 'next/og'

export const OG_SIZE = {
  width: 1200,
  height: 630,
}

export const OG_CONTENT_TYPE = 'image/png'

type OgCardOptions = {
  badge?: string
  title: string
  subtitle: string
  tags?: string[]
}

export function createOgImage({ badge, title, subtitle, tags = [] }: OgCardOptions): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px 64px',
          backgroundColor: '#06080d',
          backgroundImage:
            'radial-gradient(circle at 85% 15%, rgba(220, 38, 38, 0.22), transparent 45%), linear-gradient(135deg, #06080d 0%, #0d121d 60%, #140b10 100%)',
          color: '#ffffff',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        }}
      >
        {/* Top Bar: Brand + Optional Route Badge */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                backgroundColor: '#dc2626',
                fontSize: '20px',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                color: '#ffffff',
              }}
            >
              KP
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span
                style={{
                  fontSize: '22px',
                  fontWeight: 900,
                  letterSpacing: '0.08em',
                  color: '#ffffff',
                }}
              >
                KPWIKI
              </span>
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: '#9ca3af',
                }}
              >
                KPWIKI.VERCEL.APP
              </span>
            </div>
          </div>

          {badge ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px 20px',
                borderRadius: '999px',
                border: '1px solid rgba(239, 68, 68, 0.45)',
                backgroundColor: 'rgba(220, 38, 38, 0.14)',
                fontSize: '16px',
                fontWeight: 800,
                letterSpacing: '0.14em',
                color: '#f87171',
                textTransform: 'uppercase',
              }}
            >
              {badge}
            </div>
          ) : null}
        </div>

        {/* Center: Title + Subtitle */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            maxWidth: '1020px',
          }}
        >
          <div
            style={{
              width: '72px',
              height: '5px',
              borderRadius: '999px',
              backgroundColor: '#ef4444',
              display: 'flex',
            }}
          />
          <div
            style={{
              fontSize: title.length > 38 ? '52px' : '62px',
              fontWeight: 900,
              lineHeight: 1.08,
              letterSpacing: '-0.02em',
              color: '#ffffff',
              display: 'flex',
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: '26px',
              fontWeight: 500,
              lineHeight: 1.4,
              color: '#cbd5e1',
              display: 'flex',
            }}
          >
            {subtitle}
          </div>
        </div>

        {/* Bottom: Tags / Stats + Domain */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            width: '100%',
            paddingTop: '24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.12)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            {tags.map((tag) => (
              <div
                key={tag}
                style={{
                  display: 'flex',
                  padding: '8px 16px',
                  borderRadius: '8px',
                  backgroundColor: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.12)',
                  fontSize: '16px',
                  fontWeight: 700,
                  color: '#e2e8f0',
                }}
              >
                {tag}
              </div>
            ))}
          </div>

          <span
            style={{
              fontSize: '16px',
              fontWeight: 700,
              color: '#94a3b8',
              letterSpacing: '0.06em',
            }}
          >
            Gaming Encyclopedia &amp; Guides
          </span>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    },
  )
}
