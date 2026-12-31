import React, { useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { EnvelopeType } from '../../../shared/models/invitation.models';

interface LuxuryEnvelope3DProps {
  type: EnvelopeType;
  stage: 'sealed' | 'opening' | 'opened';
  envelopeColor: string;
  waxSealColor: string;
  monogramInitials: string;
  primaryTitle: string;
  familyLine?: string;
  dateCityLine?: string;
  showBismillah?: boolean;
  onOpen: () => void;
}

const SPARKLE_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

/**
 * Museum-Grade 3D Tactile Unboxing Engine for EVINORA
 * Powered by photorealistic studio textures (cotton, velvet, Sidi Bou Saïd wood, gold damask),
 * sculpted 3D silk bows, curved Euro-flap geometry, spring-damped 3D tilt, and golden dust burst.
 */
export const LuxuryEnvelope3D: React.FC<LuxuryEnvelope3DProps> = React.memo(({
  type,
  stage,
  envelopeColor,
  waxSealColor,
  monogramInitials,
  primaryTitle,
  familyLine,
  dateCityLine,
  showBismillah = false,
  onOpen,
}) => {
  const [isHovered, setIsHovered] = useState(false);

  // Interactive 3D Pointer Tilt (spring-damped for tactile weight)
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothRotateX = useSpring(useTransform(pointerY, [-0.5, 0.5], [10, -10]), {
    stiffness: 170,
    damping: 22,
  });
  const smoothRotateY = useSpring(useTransform(pointerX, [-0.5, 0.5], [-11, 11]), {
    stiffness: 170,
    damping: 22,
  });
  const sheenX = useSpring(useTransform(pointerX, [-0.5, 0.5], ['12%', '88%']), {
    stiffness: 140,
    damping: 24,
  });
  const sheenY = useSpring(useTransform(pointerY, [-0.5, 0.5], ['12%', '88%']), {
    stiffness: 140,
    damping: 24,
  });
  const sheenBackground = useTransform(
    [sheenX, sheenY],
    ([x, y]) =>
      `radial-gradient(circle at ${x} ${y}, rgba(255, 252, 240, 0.42) 0%, transparent 56%)`
  );

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (stage !== 'sealed') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerX.set(Math.max(-0.5, Math.min(0.5, nx)));
    pointerY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    pointerX.set(0);
    pointerY.set(0);
  };

  const isLightEnvelope =
    envelopeColor.toLowerCase() === '#f5efe4' ||
    envelopeColor.toLowerCase() === '#e8ddce' ||
    envelopeColor.toLowerCase() === '#faf8f4' ||
    envelopeColor.toLowerCase() === '#ffffff';

  const effectiveSealBg = `radial-gradient(circle at 28% 24%, rgba(255,255,255,0.42) 0%, ${waxSealColor} 40%, rgba(20,8,6,0.92) 100%)`;

  // Sculpted 3D Silk Satin Bow SVG (used on Gatefold & Velvet Pocket)
  const renderSilkBow = (topPercent: string) => (
    <motion.div
      animate={stage === 'opening' ? { scale: 1.18, opacity: 0 } : { scale: 1, opacity: 1 }}
      transition={{ duration: 0.42 }}
      style={{
        position: 'absolute',
        top: topPercent,
        left: '50%',
        transform: 'translate(-50%, -44%)',
        width: '176px',
        height: '92px',
        zIndex: 11,
        pointerEvents: 'none',
        filter: 'drop-shadow(0 8px 14px rgba(15, 23, 42, 0.34))',
      }}
    >
      <svg viewBox="0 0 180 96" style={{ width: '100%', height: '100%' }} aria-hidden="true">
        <defs>
          <linearGradient id="silkGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5E6C8" />
            <stop offset="45%" stopColor="#C8A569" />
            <stop offset="100%" stopColor="#8F6E3A" />
          </linearGradient>
          <linearGradient id="silkGoldDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#B89355" />
            <stop offset="100%" stopColor="#6D5126" />
          </linearGradient>
        </defs>
        {/* Hanging Silk Tails */}
        <path d="M84 48 L56 92 L70 86 L88 52 Z" fill="url(#silkGoldDark)" />
        <path d="M96 48 L124 92 L110 86 L92 52 Z" fill="url(#silkGoldDark)" />
        {/* Left & Right Sculpted Bow Loops */}
        <path
          d="M86 44 C56 12, 14 14, 18 42 C22 66, 60 62, 86 48 Z"
          fill="url(#silkGold)"
          stroke="rgba(255,248,230,0.45)"
          strokeWidth="0.8"
        />
        <path
          d="M94 44 C124 12, 166 14, 162 42 C158 66, 120 62, 94 48 Z"
          fill="url(#silkGold)"
          stroke="rgba(255,248,230,0.45)"
          strokeWidth="0.8"
        />
        {/* Inner Loop Depth Folds */}
        <path d="M82 46 C60 32, 34 34, 34 44 C46 52, 66 52, 82 48 Z" fill="rgba(75,52,20,0.3)" />
        <path d="M98 46 C120 32, 146 34, 146 44 C134 52, 114 52, 98 48 Z" fill="rgba(75,52,20,0.3)" />
      </svg>
    </motion.div>
  );

  // Shared 3D Sculpted Wax Seal + 10-Particle Golden Dust Burst
  const renderWaxSeal = (size = 86, zIndex = 14) => (
    <motion.button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      aria-label="Ouvrir le courrier"
      initial={{ scale: 1, opacity: 1 }}
      animate={
        stage === 'opening'
          ? { scale: 1.24, opacity: 0, y: -22, rotate: -10 }
          : { scale: 1, opacity: 1, y: 0, rotate: 0 }
      }
      transition={{ duration: 0.45, ease: 'easeOut' }}
      whileHover={{ scale: 1.09 }}
      whileTap={{ scale: 0.94 }}
      style={{
        position: 'relative',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        zIndex,
      }}
    >
      {/* Golden Shimmer Dust Burst on Seal Break */}
      {stage === 'opening' &&
        SPARKLE_ANGLES.map((angle, idx) => {
          const rad = (angle * Math.PI) / 180;
          const dist = idx % 2 === 0 ? 68 : 48;
          return (
            <motion.span
              key={angle}
              initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
              animate={{
                x: Math.cos(rad) * dist,
                y: Math.sin(rad) * dist,
                opacity: 0,
                scale: 0.15,
              }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: idx % 2 === 0 ? '6px' : '4px',
                height: idx % 2 === 0 ? '6px' : '4px',
                borderRadius: '50%',
                background: 'radial-gradient(circle, #FFFDF5 0%, #D4AF37 70%)',
                boxShadow: '0 0 10px rgba(212, 175, 55, 0.95)',
                pointerEvents: 'none',
              }}
            />
          );
        })}

      {/* GPU-Composited Pulse Ring (Zero box-shadow repaints at 60fps!) */}
      {stage === 'sealed' && (
        <motion.span
          aria-hidden="true"
          animate={{ scale: [1, 1.32], opacity: [0.45, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '2px solid rgba(194, 162, 110, 0.72)',
            pointerEvents: 'none',
            willChange: 'transform, opacity',
          }}
        />
      )}

      {/* Sculpted Organic Poured-Wax Silhouette with Static Shadow */}
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: '46% 54% 52% 48% / 53% 47% 53% 47%',
          background: effectiveSealBg,
          boxShadow: '0 16px 32px rgba(15, 23, 42, 0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          border: '1.5px solid rgba(255, 238, 214, 0.4)',
          position: 'relative',
        }}
      >
        {/* Specular Wet-Wax Highlight Crescent */}
        <div
          style={{
            position: 'absolute',
            top: '8px',
            left: '14px',
            width: '32%',
            height: '18%',
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.28)',
            transform: 'rotate(-24deg)',
            filter: 'blur(2px)',
            pointerEvents: 'none',
          }}
        />
        {/* Inner Pressed Brass-Die Depression */}
        <div
          style={{
            width: `${Math.round(size * 0.74)}px`,
            height: `${Math.round(size * 0.74)}px`,
            borderRadius: '50%',
            border: '1.5px solid rgba(255, 234, 200, 0.48)',
            boxShadow:
              'inset 0 4px 10px rgba(18, 6, 8, 0.56), 0 1px 2px rgba(255, 234, 200, 0.32)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--tpl-font-heading, serif)',
              fontSize: size > 90 ? '1.22rem' : '1.08rem',
              fontWeight: 600,
              color: '#FFF8EE',
              textShadow: '0 1px 3px rgba(0,0,0,0.62)',
              letterSpacing: '0.05em',
            }}
          >
            {monogramInitials}
          </span>
        </div>
      </div>
    </motion.button>
  );

  /* =========================================================================
     VARIANT 1: 3D SIDI BOU SAÏD PHOTOREALISTIC STUDDED HERITAGE DOUBLE DOOR
     ========================================================================= */
  if (type === 'tunisian-studded-door') {
    return (
      <div
        onPointerMove={handlePointerMove}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={handlePointerLeave}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '378px',
          height: '482px',
          perspective: '1800px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 3D Ground Shadow */}
        <motion.div
          animate={{
            scale: stage === 'opening' ? 1.14 : isHovered ? 1.04 : 1,
            opacity: stage === 'opening' ? 0.24 : 0.52,
          }}
          style={{
            position: 'absolute',
            bottom: '-20px',
            left: '10%',
            right: '10%',
            height: '28px',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(15, 31, 61, 0.45) 0%, transparent 72%)',
            filter: 'blur(11px)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          onClick={onOpen}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
            rotateX: stage === 'sealed' ? smoothRotateX : 0,
            rotateY: stage === 'sealed' ? smoothRotateY : 0,
            cursor: stage === 'sealed' ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Warm Golden Sunlit Card Revealed Behind Arch Doors */}
          <motion.div
            animate={
              stage === 'opening'
                ? { scale: 1.06, opacity: 1 }
                : { scale: 0.93, opacity: 0.35 }
            }
            transition={{ duration: 1.15, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute',
              inset: '14px',
              borderRadius: '180px 180px 14px 14px',
              backgroundColor: '#FFFDF9',
              backgroundImage: `url('/assets/envelope/paper-cotton-ivory.jpg')`,
              backgroundSize: 'cover',
              border: `2px solid ${waxSealColor}`,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
              textAlign: 'center',
              boxShadow: '0 24px 60px rgba(15, 31, 61, 0.28), 0 0 48px rgba(212, 175, 55, 0.3)',
            }}
          >
            <div style={{ color: '#9A7B48', fontSize: '1.3rem', marginBottom: '0.4rem' }}>✦</div>
            {familyLine && (
              <span
                style={{
                  fontSize: '0.68rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.15em',
                  color: '#5A687E',
                  marginBottom: '0.35rem',
                }}
              >
                {familyLine}
              </span>
            )}
            <h2
              style={{
                fontFamily: 'var(--tpl-font-heading, serif)',
                fontSize: '1.95rem',
                color: '#14284B',
                marginBottom: '0.3rem',
              }}
            >
              {primaryTitle}
            </h2>
            {dateCityLine && (
              <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#9A7B48' }}>
                {dateCityLine}
              </span>
            )}
          </motion.div>

          {/* Left Photorealistic Sidi Bou Saïd Studded Door Leaf */}
          <motion.div
            animate={
              stage === 'opening'
                ? { rotateY: -124, opacity: 0.12 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 1.32, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: '0 50% 0 0',
              backgroundImage: `url('/assets/envelope/sidi-bou-door.jpg')`,
              backgroundSize: '200% 100%',
              backgroundPosition: 'left center',
              borderRadius: '189px 0 0 16px',
              border: '3px solid #D4B47A',
              borderRight: '1.5px solid rgba(212, 180, 122, 0.85)',
              transformOrigin: 'left center',
              boxShadow: 'inset -14px 0 28px rgba(0,0,0,0.42)',
              zIndex: 5,
            }}
          />

          {/* Right Photorealistic Sidi Bou Saïd Studded Door Leaf */}
          <motion.div
            animate={
              stage === 'opening'
                ? { rotateY: 124, opacity: 0.12 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 1.32, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: '0 0 0 50%',
              backgroundImage: `url('/assets/envelope/sidi-bou-door.jpg')`,
              backgroundSize: '200% 100%',
              backgroundPosition: 'right center',
              borderRadius: '0 189px 16px 0',
              border: '3px solid #D4B47A',
              borderLeft: '1.5px solid rgba(212, 180, 122, 0.85)',
              transformOrigin: 'right center',
              boxShadow: 'inset 14px 0 28px rgba(0,0,0,0.42)',
              zIndex: 5,
            }}
          />

          {/* Interactive Specular Glint */}
          {stage === 'sealed' && (
            <motion.div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '189px 189px 16px 16px',
                pointerEvents: 'none',
                zIndex: 10,
                opacity: isHovered ? 0.45 : 0,
                transition: 'opacity 0.35s ease',
                background: sheenBackground,
              }}
            />
          )}

          {/* Hammered Brass Knocker / Wax Seal Trigger */}
          {renderWaxSeal(94, 14)}
        </motion.div>
      </div>
    );
  }

  /* =========================================================================
     VARIANT 2: 3D ROYAL BROCADE DAMASK GATEFOLD + SCULPTED 3D SILK BOW
     ========================================================================= */
  if (type === 'floral-gatefold') {
    return (
      <div
        onPointerMove={handlePointerMove}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={handlePointerLeave}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '396px',
          height: '346px',
          perspective: '1850px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 3D Ground Shadow */}
        <motion.div
          animate={{
            scale: stage === 'opening' ? 1.12 : isHovered ? 1.05 : 1,
            opacity: stage === 'opening' ? 0.18 : 0.48,
          }}
          style={{
            position: 'absolute',
            bottom: '-22px',
            left: '8%',
            right: '8%',
            height: '28px',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(15, 23, 42, 0.36) 0%, transparent 72%)',
            filter: 'blur(12px)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          onClick={onOpen}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
            rotateX: stage === 'sealed' ? smoothRotateX : 0,
            rotateY: stage === 'sealed' ? smoothRotateY : 0,
            cursor: stage === 'sealed' ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Inner Glowing Cotton Card */}
          <motion.div
            animate={
              stage === 'opening'
                ? { scale: 1.07, z: 36, opacity: 1 }
                : { scale: 0.94, z: 0, opacity: 0.88 }
            }
            transition={{ duration: 1.1, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute',
              inset: '10px',
              borderRadius: '10px',
              backgroundColor: '#FFFDF9',
              backgroundImage: `url('/assets/envelope/paper-cotton-ivory.jpg')`,
              backgroundSize: 'cover',
              border: '1.5px solid rgba(194, 162, 110, 0.78)',
              boxShadow: '0 24px 56px rgba(15, 23, 42, 0.24)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1.5rem',
              textAlign: 'center',
              zIndex: 2,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '10px',
                border: '1px solid rgba(194, 162, 110, 0.55)',
                borderRadius: '6px',
                pointerEvents: 'none',
              }}
            />
            {showBismillah && (
              <div
                dir="rtl"
                style={{
                  fontFamily: "'Aref Ruqaa', 'Amiri', serif",
                  fontSize: '0.96rem',
                  color: '#9A7B48',
                  marginBottom: '0.35rem',
                }}
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            )}
            <h2
              style={{
                fontFamily: 'var(--tpl-font-heading, serif)',
                fontSize: '1.88rem',
                color: '#14284B',
                marginBottom: '0.35rem',
              }}
            >
              {primaryTitle}
            </h2>
            {dateCityLine && (
              <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#9A7B48' }}>
                {dateCityLine}
              </span>
            )}
          </motion.div>

          {/* Left Photorealistic Embossed Gold Damask Wing */}
          <motion.div
            animate={
              stage === 'opening'
                ? { rotateY: -130, opacity: 0.1 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 1.25, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: '0 50% 0 0',
              backgroundImage: `url('/assets/envelope/brocade-gold-damask.jpg')`,
              backgroundSize: '200% 100%',
              backgroundPosition: 'left center',
              borderRadius: '10px 0 0 10px',
              border: '1.5px solid rgba(194, 162, 110, 0.8)',
              borderRight: '1px solid rgba(194, 162, 110, 0.65)',
              transformOrigin: 'left center',
              boxShadow: 'inset -10px 0 22px rgba(40, 28, 12, 0.22)',
              zIndex: 6,
            }}
          />

          {/* Right Photorealistic Embossed Gold Damask Wing */}
          <motion.div
            animate={
              stage === 'opening'
                ? { rotateY: 130, opacity: 0.1 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 1.25, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: '0 0 0 50%',
              backgroundImage: `url('/assets/envelope/brocade-gold-damask.jpg')`,
              backgroundSize: '200% 100%',
              backgroundPosition: 'right center',
              borderRadius: '0 10px 10px 0',
              border: '1.5px solid rgba(194, 162, 110, 0.8)',
              borderLeft: '1px solid rgba(194, 162, 110, 0.65)',
              transformOrigin: 'right center',
              boxShadow: 'inset 10px 0 22px rgba(40, 28, 12, 0.22)',
              zIndex: 6,
            }}
          />

          {/* Horizontal Satin Gold Waist Ribbon */}
          <motion.div
            animate={stage === 'opening' ? { scaleX: 1.15, opacity: 0 } : { scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.42 }}
            style={{
              position: 'absolute',
              left: '-3px',
              right: '-3px',
              top: '50%',
              height: '24px',
              transform: 'translateY(-50%)',
              background:
                'linear-gradient(180deg, #F5E6C8 0%, #C29E60 48%, #8F6E3A 100%)',
              boxShadow: '0 6px 16px rgba(15, 23, 42, 0.28)',
              zIndex: 8,
              pointerEvents: 'none',
            }}
          />

          {/* Sculpted 3D Silk Satin Bow */}
          {renderSilkBow('50%')}

          {/* Central 3D Wax Seal */}
          {renderWaxSeal(82, 14)}
        </motion.div>
      </div>
    );
  }

  /* =========================================================================
     VARIANT 3: 3D MINIMAL ARCH & TRANSLUCENT VELLUM JACKET (PARISIAN COUTURE)
     ========================================================================= */
  if (type === 'minimal-arch-card') {
    return (
      <div
        onPointerMove={handlePointerMove}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={handlePointerLeave}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '352px',
          height: '452px',
          perspective: '1800px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 3D Ground Shadow */}
        <motion.div
          animate={{
            scale: stage === 'opening' ? 1.08 : isHovered ? 1.04 : 1,
            opacity: stage === 'opening' ? 0.22 : 0.44,
          }}
          style={{
            position: 'absolute',
            bottom: '-22px',
            left: '12%',
            right: '12%',
            height: '26px',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(20, 40, 75, 0.34) 0%, transparent 72%)',
            filter: 'blur(11px)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          onClick={onOpen}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
            rotateX: stage === 'sealed' ? smoothRotateX : 0,
            rotateY: stage === 'sealed' ? smoothRotateY : 0,
            cursor: stage === 'sealed' ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Inner Arched Cotton Card */}
          <motion.div
            animate={
              stage === 'opening'
                ? { scale: 1.05, y: -10, opacity: 1 }
                : { scale: 0.96, y: 0, opacity: 1 }
            }
            transition={{ duration: 1.1, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute',
              inset: '6px',
              borderRadius: '176px 176px 14px 14px',
              backgroundColor: '#FFFDF9',
              backgroundImage: `url('/assets/envelope/paper-cotton-ivory.jpg')`,
              backgroundSize: 'cover',
              border: '1.5px solid rgba(194, 162, 110, 0.75)',
              boxShadow: '0 24px 56px rgba(20, 40, 75, 0.18)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '2rem 1.4rem',
              textAlign: 'center',
              zIndex: 2,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '12px',
                borderRadius: '166px 166px 8px 8px',
                border: '1px solid rgba(194, 162, 110, 0.48)',
                pointerEvents: 'none',
              }}
            />
            {showBismillah && (
              <div
                dir="rtl"
                style={{
                  fontFamily: "'Aref Ruqaa', 'Amiri', serif",
                  fontSize: '0.98rem',
                  color: '#9A7B48',
                  marginBottom: '0.45rem',
                }}
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            )}
            {familyLine && (
              <span
                style={{
                  fontSize: '0.66rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.16em',
                  color: '#5A687E',
                  marginBottom: '0.4rem',
                }}
              >
                {familyLine}
              </span>
            )}
            <h2
              style={{
                fontFamily: 'var(--tpl-font-heading, serif)',
                fontSize: '2rem',
                color: '#14284B',
                marginBottom: '0.4rem',
              }}
            >
              {primaryTitle}
            </h2>
            {dateCityLine && (
              <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#9A7B48' }}>
                {dateCityLine}
              </span>
            )}
          </motion.div>

          {/* Translucent Frosted Vellum Wrap Jacket */}
          <motion.div
            animate={
              stage === 'opening'
                ? { rotateY: -118, opacity: 0 }
                : { rotateY: 0, opacity: 1 }
            }
            transition={{ duration: 1.18, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '180px 180px 16px 16px',
              background:
                'linear-gradient(145deg, rgba(255, 255, 255, 0.74) 0%, rgba(242, 246, 252, 0.56) 55%, rgba(232, 224, 212, 0.66) 100%)',
              backdropFilter: 'blur(7px)',
              WebkitBackdropFilter: 'blur(7px)',
              border: '1.5px solid rgba(194, 162, 110, 0.58)',
              boxShadow: 'inset 0 0 26px rgba(255, 255, 255, 0.7), 0 12px 28px rgba(20, 40, 75, 0.1)',
              transformOrigin: 'left center',
              zIndex: 6,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <svg
              viewBox="0 0 352 452"
              style={{ width: '100%', height: '100%', opacity: 0.7 }}
              aria-hidden="true"
            >
              <path
                d="M24 430 V182 C24 90 93 22 176 22 C259 22 328 90 328 182 V430 Z"
                fill="none"
                stroke="#C2A26E"
                strokeWidth="1.1"
              />
              <path
                d="M36 418 V186 C36 102 99 36 176 36 C253 36 316 102 316 186 V418 Z"
                fill="none"
                stroke="#C2A26E"
                strokeWidth="0.65"
                strokeDasharray="3 5"
              />
            </svg>
          </motion.div>

          {/* Fine Vertical Gold Silk Thread */}
          <motion.div
            animate={stage === 'opening' ? { scaleY: 0, opacity: 0 } : { scaleY: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: '50%',
              width: '2px',
              transform: 'translateX(-50%)',
              background:
                'linear-gradient(180deg, rgba(194,162,110,0.3) 0%, #D4AF37 50%, rgba(194,162,110,0.3) 100%)',
              zIndex: 8,
              pointerEvents: 'none',
            }}
          />

          {renderWaxSeal(86, 14)}
        </motion.div>
      </div>
    );
  }

  /* =========================================================================
     VARIANT 4: 3D PHOTOREALISTIC PLUSH VELVET POCKET + 3D SILK BOW
     ========================================================================= */
  if (type === 'velvet-pocket-ribbon') {
    const velvetTint = isLightEnvelope ? 'rgba(20, 40, 75, 0.35)' : `${envelopeColor}88`;
    return (
      <div
        onPointerMove={handlePointerMove}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={handlePointerLeave}
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: '362px',
          height: '442px',
          perspective: '1850px',
          marginTop: '2.2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* 3D Ground Shadow */}
        <motion.div
          animate={{
            scale: stage === 'opening' ? 0.9 : isHovered ? 1.05 : 1,
            opacity: stage === 'opening' ? 0.14 : 0.5,
          }}
          style={{
            position: 'absolute',
            bottom: '-24px',
            left: '10%',
            right: '10%',
            height: '28px',
            borderRadius: '50%',
            background: 'radial-gradient(ellipse, rgba(15, 31, 61, 0.44) 0%, transparent 72%)',
            filter: 'blur(12px)',
            pointerEvents: 'none',
          }}
        />

        <motion.div
          onClick={onOpen}
          animate={
            stage === 'opening'
              ? { y: 120, opacity: 0, scale: 0.96 }
              : { y: 0, opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.95, delay: 1.25, ease: [0.22, 1, 0.36, 1] }}
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            transformStyle: 'preserve-3d',
            rotateX: stage === 'sealed' ? smoothRotateX : 0,
            rotateY: stage === 'sealed' ? smoothRotateY : 0,
            cursor: stage === 'sealed' ? 'pointer' : 'default',
          }}
        >
          {/* 1. Velvet Pocket Back Wall */}
          <div
            style={{
              position: 'absolute',
              inset: '26px 0 0 0',
              borderRadius: '14px',
              backgroundImage: `linear-gradient(160deg, ${velvetTint}, rgba(8, 16, 34, 0.65)), url('/assets/envelope/velvet-royal-navy.jpg')`,
              backgroundSize: 'cover',
              border: '1.5px solid rgba(213, 188, 147, 0.6)',
              boxShadow: '0 30px 68px rgba(15, 31, 61, 0.36)',
              zIndex: 1,
            }}
          />

          {/* 2. Tall Royal Cotton Card (Peeks Out at Top, Glides Upward Out of Velvet Sleeve!) */}
          <motion.div
            initial={{ y: 0 }}
            animate={stage === 'opening' ? { y: -178, scale: 1.03 } : { y: 0, scale: 1 }}
            transition={{ duration: 1.15, delay: 0.48, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: 'absolute',
              left: '16px',
              right: '16px',
              top: '0',
              height: '396px',
              borderRadius: '10px',
              backgroundColor: '#FFFDF9',
              backgroundImage: `url('/assets/envelope/paper-cotton-ivory.jpg')`,
              backgroundSize: 'cover',
              border: '1.5px solid rgba(194, 162, 110, 0.8)',
              boxShadow: '0 18px 42px rgba(15, 23, 42, 0.25)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              padding: '1.65rem 1.25rem',
              textAlign: 'center',
              zIndex: 4,
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '10px',
                border: '1px solid rgba(194, 162, 110, 0.55)',
                borderRadius: '6px',
                pointerEvents: 'none',
              }}
            />
            {showBismillah && (
              <div
                dir="rtl"
                style={{
                  fontFamily: "'Aref Ruqaa', 'Amiri', serif",
                  fontSize: '0.96rem',
                  color: '#9A7B48',
                  marginBottom: '0.45rem',
                }}
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </div>
            )}
            <span
              style={{
                fontSize: '0.64rem',
                textTransform: 'uppercase',
                letterSpacing: '0.16em',
                color: '#5A687E',
                marginBottom: '0.35rem',
              }}
            >
              {familyLine || 'INVITATION DE PRESTIGE'}
            </span>
            <h2
              style={{
                fontFamily: 'var(--tpl-font-heading, serif)',
                fontSize: '1.9rem',
                color: '#14284B',
                marginBottom: '0.35rem',
              }}
            >
              {primaryTitle}
            </h2>
            {dateCityLine && (
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9A7B48' }}>
                {dateCityLine}
              </span>
            )}
          </motion.div>

          {/* 3. Photorealistic Plush Velvet Front Sleeve */}
          <div
            style={{
              position: 'absolute',
              inset: '110px 0 0 0',
              borderRadius: '10px 10px 14px 14px',
              backgroundImage: `linear-gradient(150deg, ${velvetTint}, rgba(8, 16, 34, 0.48)), url('/assets/envelope/velvet-royal-navy.jpg')`,
              backgroundSize: 'cover',
              border: '1.5px solid rgba(213, 188, 147, 0.65)',
              boxShadow: 'inset 0 14px 28px rgba(0,0,0,0.34), 0 -4px 16px rgba(0,0,0,0.18)',
              zIndex: 6,
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '12px',
                border: '1px solid rgba(232, 212, 176, 0.38)',
                borderRadius: '8px',
              }}
            />
          </div>

          {/* 4. Gold Satin Belly-Band */}
          <motion.div
            animate={stage === 'opening' ? { scaleX: 1.15, opacity: 0 } : { scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.42 }}
            style={{
              position: 'absolute',
              left: '-3px',
              right: '-3px',
              top: '62%',
              height: '32px',
              transform: 'translateY(-50%)',
              background:
                'linear-gradient(180deg, #F5E6C8 0%, #C29E60 48%, #8F6E3A 100%)',
              borderTop: '1px solid rgba(255,255,255,0.65)',
              borderBottom: '1px solid rgba(85,58,20,0.45)',
              boxShadow: '0 8px 20px rgba(0,0,0,0.36)',
              zIndex: 8,
              pointerEvents: 'none',
            }}
          />

          {/* 5. Sculpted 3D Silk Satin Bow */}
          {renderSilkBow('62%')}

          {/* 6. Sculpted Wax Seal on Silk Bow */}
          <div
            style={{
              position: 'absolute',
              top: '62%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 14,
            }}
          >
            {renderWaxSeal(80, 14)}
          </div>
        </motion.div>
      </div>
    );
  }

  /* =========================================================================
     VARIANT 5: CINEMA-GRADE 3D PHOTOREALISTIC COTTON ENVELOPE (ROUNDED EURO-FLAP)
     Real cotton fiber texture across all colors + curved Euro-flap + stacked edge depth
     ========================================================================= */
  const paperLayerBg = isLightEnvelope
    ? `url('/assets/envelope/paper-cotton-ivory.jpg')`
    : `linear-gradient(145deg, ${envelopeColor}E6 0%, ${envelopeColor}F2 100%), url('/assets/envelope/paper-cotton-ivory.jpg')`;

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={handlePointerLeave}
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: '422px',
        height: '300px',
        perspective: '1950px',
        marginTop: '3.2rem',
      }}
    >
      {/* Dynamic Floating 3D Table Shadow */}
      <motion.div
        animate={{
          scale: stage === 'opening' ? 0.86 : isHovered ? 1.05 : 1,
          opacity: stage === 'opening' ? 0 : isHovered ? 0.56 : 0.44,
          y: isHovered ? 8 : 0,
        }}
        transition={{ duration: 0.45 }}
        style={{
          position: 'absolute',
          bottom: '-28px',
          left: '6%',
          right: '6%',
          height: '32px',
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(20, 40, 75, 0.36) 0%, transparent 72%)',
          filter: 'blur(12px)',
          pointerEvents: 'none',
        }}
      />

      <motion.div
        onClick={onOpen}
        animate={
          stage === 'opening'
            ? { y: 145, opacity: 0, scale: 0.96 }
            : { y: 0, opacity: 1, scale: 1 }
        }
        transition={{ duration: 0.95, delay: 1.25, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          transformStyle: 'preserve-3d',
          rotateX: stage === 'sealed' ? smoothRotateX : 0,
          rotateY: stage === 'sealed' ? smoothRotateY : 0,
          cursor: stage === 'sealed' ? 'pointer' : 'default',
        }}
      >
        {/* 1. ENVELOPE BACK BASE + STACKED 3D PAPER THICKNESS + BOTANICAL GOLD LINER */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: isLightEnvelope ? '#F5EFE4' : envelopeColor,
            backgroundImage: paperLayerBg,
            backgroundSize: 'cover',
            borderRadius: '8px',
            boxShadow:
              '0 4px 0 -1px rgba(255,253,249,0.75), 0 34px 74px rgba(20, 40, 75, 0.24), 0 8px 22px rgba(20, 40, 75, 0.12)',
            border: '1px solid rgba(194, 162, 110, 0.55)',
            zIndex: 1,
            overflow: 'hidden',
          }}
        >
          {/* Vintage Botanical Gold Engraving Inner Liner */}
          <div
            style={{
              position: 'absolute',
              inset: '8px',
              borderRadius: '5px',
              backgroundImage: `url('/assets/envelope/liner-garden-gold.jpg')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.95,
              boxShadow: 'inset 0 0 30px rgba(20, 30, 50, 0.22)',
            }}
          />
        </div>

        {/* 2. INNER HEAVY COTTON INVITATION CARD (Emerges Physically From INSIDE the Pocket!) */}
        <motion.div
          initial={{ y: 20, scale: 0.94 }}
          animate={
            stage === 'opening'
              ? { y: -165, scale: 1.02 }
              : { y: 20, scale: 0.94 }
          }
          transition={{
            duration: 1.15,
            delay: 0.62,
            ease: [0.16, 1, 0.3, 1],
          }}
          style={{
            position: 'absolute',
            left: '22px',
            right: '22px',
            top: '16px',
            height: '258px',
            backgroundColor: '#FFFDF9',
            backgroundImage: `url('/assets/envelope/paper-cotton-ivory.jpg')`,
            backgroundSize: 'cover',
            borderRadius: '8px',
            border: '1px solid rgba(194, 162, 110, 0.75)',
            boxShadow:
              '0 18px 44px rgba(15, 23, 42, 0.24), 0 2px 8px rgba(15, 23, 42, 0.1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.35rem',
            textAlign: 'center',
            zIndex: 4,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: '9px',
              border: '1px solid rgba(194, 162, 110, 0.6)',
              borderRadius: '4px',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: '13px',
              border: '0.5px solid rgba(194, 162, 110, 0.38)',
              borderRadius: '2px',
              pointerEvents: 'none',
            }}
          />
          {showBismillah && (
            <div
              dir="rtl"
              style={{
                fontFamily: "'Aref Ruqaa', 'Amiri', serif",
                fontSize: '0.96rem',
                color: '#9A7B48',
                marginBottom: '0.35rem',
              }}
            >
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
          )}
          <span
            style={{
              fontSize: '0.66rem',
              textTransform: 'uppercase',
              letterSpacing: '0.16em',
              color: '#5A687E',
              marginBottom: '0.3rem',
            }}
          >
            {familyLine || 'THE WEDDING OF'}
          </span>
          <h2
            style={{
              fontFamily: 'var(--tpl-font-heading, serif)',
              fontSize: '1.88rem',
              fontWeight: 600,
              color: '#14284B',
              marginBottom: '0.35rem',
            }}
          >
            {primaryTitle}
          </h2>
          {dateCityLine && (
            <span
              style={{
                fontSize: '0.75rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
                color: '#9A7B48',
              }}
            >
              {dateCityLine}
            </span>
          )}
        </motion.div>

        {/* 3. FRONT 3D COTTON PAPER POCKET */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 6,
            pointerEvents: 'none',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          {/* Left Fold */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: isLightEnvelope ? '#F5EFE4' : envelopeColor,
              backgroundImage: isLightEnvelope
                ? `linear-gradient(125deg, rgba(255,252,246,0.45) 0%, rgba(215,198,174,0.35) 100%), url('/assets/envelope/paper-cotton-ivory.jpg')`
                : `linear-gradient(125deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.22) 100%)`,
              backgroundSize: 'cover',
              clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
            }}
          />
          {/* Right Fold */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: isLightEnvelope ? '#F2EAE0' : envelopeColor,
              backgroundImage: isLightEnvelope
                ? `linear-gradient(235deg, rgba(246,238,225,0.45) 0%, rgba(205,186,160,0.42) 100%), url('/assets/envelope/paper-cotton-ivory.jpg')`
                : `linear-gradient(235deg, rgba(255,255,255,0.1) 0%, rgba(0,0,0,0.28) 100%)`,
              backgroundSize: 'cover',
              clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
            }}
          />
          {/* Bottom Fold */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: isLightEnvelope ? '#F7F1E7' : envelopeColor,
              backgroundImage: isLightEnvelope
                ? `linear-gradient(180deg, rgba(255,253,249,0.6) 0%, rgba(226,212,191,0.45) 100%), url('/assets/envelope/paper-cotton-ivory.jpg')`
                : `linear-gradient(180deg, rgba(255,255,255,0.14) 0%, rgba(0,0,0,0.18) 100%)`,
              backgroundSize: 'cover',
              clipPath: 'polygon(0 100%, 50% 45%, 100% 100%)',
              filter: 'drop-shadow(0 -5px 10px rgba(15, 23, 42, 0.18))',
            }}
          />

          {/* Metallic Gold Edge Crease Highlights */}
          <svg
            viewBox="0 0 422 300"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
            }}
          >
            <path
              d="M0 0 L211 156 L422 0"
              fill="none"
              stroke={isLightEnvelope ? 'rgba(154, 123, 72, 0.24)' : 'rgba(232, 212, 176, 0.35)'}
              strokeWidth="1.2"
            />
            <path
              d="M0 300 L211 135 L422 300"
              fill="none"
              stroke={isLightEnvelope ? 'rgba(154, 123, 72, 0.34)' : 'rgba(232, 212, 176, 0.45)'}
              strokeWidth="1.2"
            />
          </svg>
        </div>

        {/* 4. 3D ROTATING CURVED EURO-FLAP (Soft Rounded Couture Tip!) */}
        <motion.div
          initial={{ rotateX: 0 }}
          animate={
            stage === 'opening'
              ? { rotateX: 180, zIndex: 2 }
              : { rotateX: 0, zIndex: 8 }
          }
          transition={{
            duration: 0.9,
            delay: 0.24,
            ease: [0.32, 1.08, 0.62, 1],
          }}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '64%',
            transformOrigin: 'top center',
            transformStyle: 'preserve-3d',
            zIndex: stage === 'opening' ? 2 : 8,
            pointerEvents: 'none',
          }}
        >
          {/* Front Side of Curved Euro-Flap */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: isLightEnvelope ? '#F6F0E5' : envelopeColor,
              backgroundImage: isLightEnvelope
                ? `linear-gradient(180deg, rgba(255,253,249,0.58) 0%, rgba(224,209,187,0.42) 100%), url('/assets/envelope/paper-cotton-ivory.jpg')`
                : `linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(0,0,0,0.2) 100%)`,
              backgroundSize: 'cover',
              clipPath: 'polygon(0 0, 100% 0, 56% 96%, 50% 100%, 44% 96%)',
              backfaceVisibility: 'hidden',
              filter: 'drop-shadow(0 10px 18px rgba(15, 23, 42, 0.24))',
            }}
          />
          {/* Subtle Gold Foil V-Trim on Euro-Flap */}
          <svg
            viewBox="0 0 422 192"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              backfaceVisibility: 'hidden',
            }}
          >
            <path
              d="M8 2 L190 176 Q211 190 232 176 L414 2"
              fill="none"
              stroke="rgba(212, 175, 55, 0.58)"
              strokeWidth="1.25"
            />
          </svg>
          {/* Reverse Inner Liner of Euro-Flap (Upward-Pointing Rounded Triangle △) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: isLightEnvelope ? '#F6F0E5' : envelopeColor,
              clipPath: 'polygon(44% 4%, 50% 0%, 56% 4%, 100% 100%, 0% 100%)',
              transform: 'rotateX(180deg)',
              backfaceVisibility: 'hidden',
              filter: 'drop-shadow(0 -6px 14px rgba(15, 23, 42, 0.16))',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: '10px 14px 0 14px',
                backgroundImage: `url('/assets/envelope/liner-garden-gold.jpg')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center bottom',
                clipPath: 'polygon(44% 6%, 50% 2%, 56% 6%, 100% 100%, 0% 100%)',
                opacity: 0.96,
              }}
            />
          </div>
        </motion.div>

        {/* 5. INTERACTIVE SPECULAR LIGHT SHEEN */}
        {stage === 'sealed' && (
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '8px',
              pointerEvents: 'none',
              zIndex: 12,
              opacity: isHovered ? 0.52 : 0,
              transition: 'opacity 0.35s ease',
              background: sheenBackground,
            }}
          />
        )}

        {/* 6. SCULPTED 3D WAX STAMP SEAL */}
        <div
          style={{
            position: 'absolute',
            top: '46%',
            left: '50%',
            transform: 'translate(-50%, -20%)',
            zIndex: 20,
          }}
        >
          {renderWaxSeal(86, 20)}
        </div>
      </motion.div>
    </div>
  );
});
