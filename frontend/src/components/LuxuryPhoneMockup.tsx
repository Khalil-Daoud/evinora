import React from 'react';

interface LuxuryPhoneMockupProps {
  children: React.ReactNode;
  height?: string;
  maxWidth?: string;
}

/**
 * Studio-grade Titanium / Champagne Gold iPhone Mockup Frame
 * Features brushed metallic bezel, side hardware buttons, Dynamic Island,
 * realistic status bar, and hidden scrollbar for a clean editorial presentation.
 */
export const LuxuryPhoneMockup: React.FC<LuxuryPhoneMockupProps> = ({
  children,
  height = '680px',
  maxWidth = '396px',
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth,
        marginInline: 'auto',
      }}
    >
      {/* Left Side Hardware Buttons (Silent + Volume Up/Down) */}
      <div
        style={{
          position: 'absolute',
          left: '-3px',
          top: '108px',
          width: '3px',
          height: '26px',
          borderRadius: '2px 0 0 2px',
          background: 'linear-gradient(180deg, #D8C5A8, #8E795B, #D8C5A8)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '-3px',
          top: '152px',
          width: '3px',
          height: '46px',
          borderRadius: '2px 0 0 2px',
          background: 'linear-gradient(180deg, #D8C5A8, #8E795B, #D8C5A8)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: '-3px',
          top: '208px',
          width: '3px',
          height: '46px',
          borderRadius: '2px 0 0 2px',
          background: 'linear-gradient(180deg, #D8C5A8, #8E795B, #D8C5A8)',
        }}
      />
      {/* Right Side Power Button */}
      <div
        style={{
          position: 'absolute',
          right: '-3px',
          top: '175px',
          width: '3px',
          height: '64px',
          borderRadius: '0 2px 2px 0',
          background: 'linear-gradient(180deg, #D8C5A8, #8E795B, #D8C5A8)',
        }}
      />

      {/* Outer Brushed Desert-Titanium Metallic Frame */}
      <div
        style={{
          padding: '10px',
          borderRadius: '48px',
          background:
            'linear-gradient(145deg, #E2D3BC 0%, #9E8A6E 24%, #2B2621 52%, #8F7A5E 82%, #DECDB4 100%)',
          boxShadow:
            '0 38px 80px -16px rgba(41, 34, 24, 0.34), 0 14px 32px -10px rgba(41, 34, 24, 0.18), inset 0 1px 2px rgba(255,255,255,0.65)',
        }}
      >
        {/* Inner Black Glass Bezel */}
        <div
          style={{
            position: 'relative',
            borderRadius: '39px',
            background: '#121110',
            padding: '4px',
            overflow: 'hidden',
          }}
        >
          {/* Screen Viewport */}
          <div
            className="mockup-screen-scroll"
            style={{
              position: 'relative',
              height,
              borderRadius: '35px',
              overflowY: 'auto',
              overflowX: 'hidden',
              background: 'var(--surface-ivory)',
            }}
          >
            {/* iOS Status Bar & Dynamic Island */}
            <div
              style={{
                position: 'sticky',
                top: 0,
                zIndex: 60,
                height: '36px',
                padding: '0 22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background:
                  'linear-gradient(180deg, rgba(250, 248, 244, 0.92) 0%, rgba(250, 248, 244, 0) 100%)',
                pointerEvents: 'none',
                fontSize: '11px',
                fontWeight: 700,
                color: '#292724',
              }}
            >
              <span style={{ letterSpacing: '0.02em' }}>9:41</span>

              {/* Dynamic Island Pill */}
              <div
                style={{
                  width: '86px',
                  height: '22px',
                  borderRadius: '999px',
                  background: '#0F0E0D',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: '7px',
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background:
                      'radial-gradient(circle at 35% 35%, #3B4E70, #0C1018)',
                    border: '0.5px solid rgba(255,255,255,0.18)',
                  }}
                />
              </div>

              {/* Signal + Battery */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <span style={{ fontSize: '10px', fontWeight: 700 }}>5G</span>
                <div
                  style={{
                    width: '20px',
                    height: '10px',
                    borderRadius: '3px',
                    border: '1.2px solid #292724',
                    padding: '1.5px',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '82%',
                      height: '100%',
                      borderRadius: '1px',
                      background: '#292724',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Invitation Content */}
            <div style={{ marginTop: '-10px' }}>{children}</div>

            {/* Subtle iOS Home Indicator */}
            <div
              style={{
                position: 'sticky',
                bottom: '6px',
                zIndex: 60,
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
                paddingBottom: '4px',
              }}
            >
              <div
                style={{
                  width: '115px',
                  height: '4px',
                  borderRadius: '999px',
                  background: 'rgba(41, 39, 36, 0.25)',
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
