import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const alt = 'Nexa Signature CRM Workspace';
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          height: '100%',
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          backgroundColor: '#090d16',
          backgroundImage:
            'radial-gradient(circle at 25px 25px, #1e293b 2%, transparent 0%), radial-gradient(circle at 75px 75px, #0f172a 2%, transparent 0%)',
          backgroundSize: '100px 100px',
          padding: '70px 80px',
          fontFamily: 'sans-serif',
          color: '#ffffff',
          position: 'relative',
        }}
      >
        {/* Glow effect */}
        <div
          style={{
            position: 'absolute',
            top: '-10%',
            right: '-5%',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(16, 185, 129, 0.25) 0%, rgba(99, 102, 241, 0.15) 50%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />

        {/* Top bar: Brand Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '48px',
              height: '48px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              boxShadow: '0 8px 20px -4px rgba(16, 185, 129, 0.5)',
              fontSize: '24px',
              fontWeight: 800,
            }}
          >
            N
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              NEXA
            </span>
            <span style={{ fontSize: '12px', letterSpacing: '4px', color: '#10b981', fontWeight: 700 }}>
              SIGNATURE
            </span>
          </div>
        </div>

        {/* Center: Punchy Hero Typography */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '880px', zIndex: 10 }}>
          <h1
            style={{
              fontSize: '56px',
              fontWeight: 800,
              letterSpacing: '-1.5px',
              lineHeight: 1.15,
              margin: 0,
              background: 'linear-gradient(to right, #ffffff, #cbd5e1)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Scale deals faster with multi-region speed & AI copilot.
          </h1>
          <p style={{ fontSize: '24px', color: '#94a3b8', margin: 0, lineHeight: 1.4 }}>
            Enterprise multi-tenant CRM powered by isolated regional PostgreSQL clusters and automated telemetry.
          </p>
        </div>

        {/* Bottom Feature Badges */}
        <div style={{ display: 'flex', gap: '16px', zIndex: 10 }}>
          {['⚡ Multi-Region AP / EU / US', '🔒 Custom JWT Auth', '🤖 Nexa Copilot Engine', '💳 PayU Ready'].map((badge) => (
            <div
              key={badge}
              style={{
                display: 'flex',
                alignItems: 'center',
                padding: '10px 18px',
                borderRadius: '12px',
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                fontSize: '15px',
                color: '#e2e8f0',
                fontWeight: 600,
              }}
            >
              {badge}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}