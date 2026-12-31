import React, { useState, useEffect } from 'react';
import { SupportedLocale } from '../../../shared/models/invitation.models';

interface LiveCountdownProps {
  dateIso?: string;
  startTime?: string;
  activeLang: SupportedLocale;
}

/**
 * Isolated memoized countdown component.
 * Ticks every 1s locally without triggering re-renders on the parent InvitationRenderer.
 */
export const LiveCountdown: React.FC<LiveCountdownProps> = React.memo(
  ({ dateIso, startTime, activeLang }) => {
    const isRtl = activeLang === 'ar';
    const [countdown, setCountdown] = useState({
      days: 85,
      hours: 14,
      minutes: 22,
      seconds: 45,
    });

    useEffect(() => {
      const updateTimer = () => {
        const targetIso = dateIso
          ? `${dateIso}T${startTime || '20:00'}:00`
          : '2027-08-14T20:00:00';
        const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
        setCountdown({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / (1000 * 60)) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      };
      updateTimer();
      const id = setInterval(updateTimer, 1000);
      return () => clearInterval(id);
    }, [dateIso, startTime]);

    const items = [
      { val: countdown.days, label: isRtl ? 'يوم' : activeLang === 'en' ? 'Days' : 'Jours' },
      { val: countdown.hours, label: isRtl ? 'ساعة' : activeLang === 'en' ? 'Hours' : 'Heures' },
      { val: countdown.minutes, label: isRtl ? 'دقيقة' : 'Min' },
      { val: countdown.seconds, label: isRtl ? 'ثانية' : 'Sec' },
    ];

    return (
      <section style={{ textAlign: 'center', marginBottom: '2.4rem' }}>
        <h3
          style={{
            fontFamily: 'var(--tpl-font-heading, serif)',
            fontSize: '1.25rem',
            marginBottom: '0.9rem',
          }}
        >
          {isRtl
            ? 'العد التنازلي لليلة العمر'
            : activeLang === 'en'
              ? 'Counting Down to the Celebration'
              : 'Compte à rebours avant le grand jour'}
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '0.6rem',
            maxWidth: '380px',
            margin: '0 auto',
          }}
        >
          {items.map((item, i) => (
            <div
              key={i}
              style={{
                padding: '0.75rem 0.35rem',
                borderRadius: '12px',
                border: '1px solid var(--tpl-border-ornament, #E8DDCE)',
                background: 'var(--tpl-bg-primary, #FAF8F4)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--tpl-font-heading, serif)',
                  fontSize: '1.55rem',
                  fontWeight: 700,
                  color: 'var(--tpl-accent-gold, #B69A72)',
                  lineHeight: 1.1,
                }}
              >
                {item.val}
              </span>
              <span
                style={{
                  fontSize: '0.72rem',
                  color: 'var(--tpl-ink-secondary)',
                  marginTop: '0.2rem',
                }}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }
);
