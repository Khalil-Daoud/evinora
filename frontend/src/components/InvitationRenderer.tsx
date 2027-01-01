import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  Mail,
  MapPin,
  Navigation,
  Calendar,
  Sparkles,
  Check,
  Heart,
  Gift,
  Copy,
  ExternalLink,
} from 'lucide-react';
import {
  TemplateManifest,
  InvitationProject,
  SupportedLocale,
  SubEventItem,
} from '../../../shared/models/invitation.models';
import { GuestItem, RsvpWishItem, invitiniApi } from '../services/api';
import { audioSynth } from '../services/audioSynth';
import { LiveCountdown } from './LiveCountdown';
import { LuxuryEnvelope3D } from './LuxuryEnvelope3D';

interface InvitationRendererProps {
  project: InvitationProject;
  template: TemplateManifest;
  guest?: GuestItem | null;
  activeGroupCode?: string;
  startOpened?: boolean;
  initialWishes?: RsvpWishItem[];
  onRsvpSubmitted?: (rsvp: RsvpWishItem) => void;
}

export const InvitationRenderer: React.FC<InvitationRendererProps> = React.memo(({
  project,
  template,
  guest = null,
  activeGroupCode = 'all',
  startOpened = false,
  initialWishes = [],
  onRsvpSubmitted,
}) => {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'opened'>(
    startOpened ? 'opened' : 'sealed'
  );
  const [activeLang, setActiveLang] = useState<SupportedLocale>(
    project.defaultLanguage || 'fr'
  );
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [wishes, setWishes] = useState<RsvpWishItem[]>(initialWishes);

  // RSVP Form State
  const [guestName, setGuestName] = useState(guest?.fullName || '');
  const [guestPhone, setGuestPhone] = useState(guest?.phone || '');
  const [rsvpStatus, setRsvpStatus] = useState<'confirmed' | 'declined'>('confirmed');
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [selectedEvents, setSelectedEvents] = useState<string[]>([]);
  const [wishMessage, setWishMessage] = useState('');
  const [submittingRsvp, setSubmittingRsvp] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [copiedRib, setCopiedRib] = useState(false);

  const handleCopyRib = (rib: string) => {
    navigator.clipboard?.writeText(rib).catch(() => {});
    setCopiedRib(true);
    setTimeout(() => setCopiedRib(false), 2200);
  };

  const isRtl = activeLang === 'ar';

  useEffect(() => {
    return audioSynth.subscribe((playing) => setIsAudioPlaying(playing));
  }, []);

  useEffect(() => {
    setWishes(initialWishes);
  }, [initialWishes]);

  useEffect(() => {
    if (guest) {
      setGuestName(guest.fullName);
      setGuestPhone(guest.phone || '');
    }
  }, [guest]);

  // Filter visible sub-events according to Audience Group (`all`, `outiya-mariage`, `soiree-only`)
  const filteredEvents = useMemo(() => {
    const grp =
      project.audienceGroups?.find((g) => g.code === activeGroupCode) ||
      project.audienceGroups?.[0];
    if (!grp) return project.subEvents || [];
    return (project.subEvents || []).filter((e) =>
      grp.allowedSubEventIds.includes(e.id)
    );
  }, [project.subEvents, project.audienceGroups, activeGroupCode]);

  useEffect(() => {
    setSelectedEvents(filteredEvents.map((e) => e.id));
  }, [filteredEvents]);

  const primaryEvent =
    filteredEvents[filteredEvents.length - 1] || project.subEvents?.[0];

  // Compute Dynamic Theme Tokens (Palette + Custom Overrides + RTL/LTR Typography)
  const themeStyle = useMemo(() => {
    const palId = project.designOverrides?.selectedPaletteId;
    const foundPal = template.colorPalettes?.find((p) => p.id === palId);
    const baseTokens = foundPal?.tokens || template.themeTokens;
    const customTokens = project.designOverrides?.customThemeTokens || {};
    const typo = isRtl ? template.typography.rtl : template.typography.ltr;

    return {
      ...baseTokens,
      ...customTokens,
      '--tpl-font-heading': `'${typo.headingFont}', serif`,
      '--tpl-font-script': `'${typo.scriptFont}', serif`,
      '--tpl-font-body': `'${typo.bodyFont}', sans-serif`,
    } as React.CSSProperties;
  }, [project.designOverrides, template, isRtl]);

  const rawContent =
    project.contentI18n[activeLang] ||
    project.contentI18n.fr || {
      invitationIntroText: '',
      primaryTitle: project.coupleOrHostNames.partner2
        ? `${project.coupleOrHostNames.partner1} ${activeLang === 'ar' ? 'و' : '&'} ${project.coupleOrHostNames.partner2}`
        : project.coupleOrHostNames.partner1,
    };

  // Safeguard: never display stale demo "ياسمين و مهدي" / "Yasmine & Mehdi" when the couple renamed their invitation!
  const p1Clean = (project.coupleOrHostNames.partner1 || '').trim();
  const p2Clean = (project.coupleOrHostNames.partner2 || '').trim();
  const isDemoCouple = p1Clean.toLowerCase() === 'yasmine';
  const isStaleDemoTitle =
    !isDemoCouple &&
    /ياسمين|مهدي|yasmine|mehdi/i.test(rawContent.primaryTitle || '');

  const currentContent = isStaleDemoTitle
    ? {
        ...rawContent,
        primaryTitle: p2Clean
          ? `${p1Clean} ${activeLang === 'ar' ? 'و' : '&'} ${p2Clean}`
          : p1Clean,
      }
    : rawContent;

  const orderedSections = useMemo(() => {
    const list =
      project.designOverrides?.sectionOrder || template.defaultSectionOrder || [];
    return list.filter((s) => s.enabled);
  }, [project.designOverrides?.sectionOrder, template.defaultSectionOrder]);

  const activeGroupName = useMemo(() => {
    const grp = project.audienceGroups?.find((g) => g.code === activeGroupCode);
    return grp ? grp.name : '';
  }, [project.audienceGroups, activeGroupCode]);

  const handleOpenEnvelope = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    audioSynth.playPaperRustle();
    if (project.designOverrides?.audioEnabled !== false) {
      audioSynth.startMusic(
        project.designOverrides?.audioUrl || template.defaultAudioUrl || 'sacred-garden-piano'
      );
    }
    // 1.75s locked-60fps photorealistic paper envelope unboxing (optimized for mid-range phones):
    // 0.0s: wax seal lifts -> 0.16s: cotton flap rotates 180deg revealing botanical gold liner
    // -> 0.46s: inner invitation card glides smoothly upward -> 1.75s: seamless crossfade into mini-site
    setTimeout(() => {
      setStage('opened');
    }, 1750);
  };

  const formatDate = (dateIso: string) => {
    if (!dateIso) return '';
    try {
      const d = new Date(dateIso + 'T12:00:00');
      const locMap: Record<SupportedLocale, string> = {
        fr: 'fr-FR',
        ar: 'ar-TN',
        en: 'en-US',
        de: 'de-DE',
      };
      return d.toLocaleDateString(locMap[activeLang] || 'fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return dateIso;
    }
  };

  const getLocalized = (obj: any) => {
    if (!obj) return '';
    return obj[activeLang] || obj.fr || '';
  };

  const downloadIcs = (ev: SubEventItem) => {
    const title = `${getLocalized(ev.titleI18n)} — ${currentContent.primaryTitle}`;
    const dateClean = ev.dateIso.replace(/-/g, '');
    const timeClean = (ev.startTime || '20:00').replace(':', '') + '00';
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Evinora//Digital Invitation//FR',
      'BEGIN:VEVENT',
      `SUMMARY:${title}`,
      `DTSTART:${dateClean}T${timeClean}`,
      `LOCATION:${ev.venueName}, ${ev.address}, ${ev.city}`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ev.code || 'invitation'}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSubmittingRsvp(true);
    try {
      const res = await invitiniApi.submitRsvp(project.slug, {
        guestToken: guest?.uniqueToken,
        guestName,
        guestPhone,
        audienceGroupCode: activeGroupCode,
        status: rsvpStatus,
        adultsCount,
        childrenCount,
        attendingSubEventIds:
          selectedEvents.length > 0
            ? selectedEvents
            : filteredEvents.map((ev) => ev.id),
        message: wishMessage,
      });
      setRsvpDone(true);
      if (res.rsvp.message) {
        setWishes((prev) => [res.rsvp, ...prev]);
      }
      onRsvpSubmitted?.(res.rsvp);
    } finally {
      setSubmittingRsvp(false);
    }
  };

  const maxAllowedAdults =
    guest?.maxAllowedPlusOnes || project.rsvpConfig?.defaultMaxPlusOnes || 4;

  const envColor =
    project.designOverrides?.envelopeColor || template.envelope.envelopeColor;
  const sealColor =
    project.designOverrides?.waxSealColor || template.envelope.waxSealColor;

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      style={{
        ...themeStyle,
        backgroundColor: 'var(--tpl-bg-primary, #FAF8F4)',
        color: 'var(--tpl-ink-primary, #292724)',
        fontFamily: 'var(--tpl-font-body, sans-serif)',
        minHeight: '100%',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflowX: 'hidden',
        transition: 'background-color 0.35s ease, color 0.35s ease',
      }}
    >
      {/* FLOATING GUEST CONTROLS BAR (Language Switcher FR | عربي | EN, Audio Mute, Replay Envelope) */}
      <div
        style={{
          position: 'sticky',
          top: '0.75rem',
          zIndex: 50,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0.5rem 1rem',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            gap: '0.3rem',
            background: 'rgba(250, 248, 244, 0.96)',
            padding: '0.26rem',
            borderRadius: '999px',
            border: '1px solid rgba(182, 154, 114, 0.4)',
            boxShadow: '0 6px 18px rgba(0,0,0,0.08)',
            pointerEvents: 'auto',
          }}
        >
          {project.languages.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setActiveLang(lang)}
              style={{
                border: 'none',
                background:
                  activeLang === lang
                    ? 'var(--tpl-accent-gold, #B69A72)'
                    : 'transparent',
                color: activeLang === lang ? '#1C1A17' : '#292724',
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '0.3rem 0.7rem',
                borderRadius: '999px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {lang === 'ar' ? 'عربي' : lang.toUpperCase()}
            </button>
          ))}
        </div>

        <div
          style={{
            display: 'inline-flex',
            gap: '0.35rem',
            background: 'rgba(250, 248, 244, 0.96)',
            padding: '0.26rem',
            borderRadius: '999px',
            border: '1px solid rgba(182, 154, 114, 0.4)',
            boxShadow: '0 6px 18px rgba(0,0,0,0.08)',
            pointerEvents: 'auto',
          }}
        >
          {stage === 'opened' && (
            <button
              type="button"
              onClick={() => setStage('sealed')}
              style={{
                border: 'none',
                background: 'transparent',
                color: '#292724',
                fontSize: '0.74rem',
                fontWeight: 700,
                padding: '0.3rem 0.65rem',
                borderRadius: '999px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
              }}
            >
              <Mail size={13} />
              {isRtl ? 'الظرف' : 'Enveloppe'}
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              audioSynth.toggleMusic(
                project.designOverrides?.audioUrl || template.defaultAudioUrl
              )
            }
            style={{
              border: 'none',
              background: isAudioPlaying
                ? 'rgba(182, 154, 114, 0.25)'
                : 'transparent',
              color: '#292724',
              padding: '0.32rem 0.55rem',
              borderRadius: '999px',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
            }}
            title="Musique"
          >
            {isAudioPlaying ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
      </div>

      {/* =====================================================================
          STAGE 1 & 2: REALISTIC 3D TACTILE ENVELOPE / DOOR UNBOXING
          Inspired by luxury stationery unboxing (The Sacred Garden style)
          ===================================================================== */}
      <AnimatePresence mode="wait">
        {stage !== 'opened' ? (
          <motion.div
            key="envelope-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
            style={{
              flex: 1,
              minHeight: '460px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem 1rem 1.75rem',
              perspective: '1600px',
              background:
                'radial-gradient(circle at 50% 42%, rgba(232, 221, 206, 0.42) 0%, rgba(250, 248, 244, 0) 70%)',
            }}
          >
            {/* Personalized Salutation Above Envelope */}
            <motion.div
              animate={
                stage === 'opening'
                  ? { opacity: 0, y: -14 }
                  : { opacity: 1, y: 0 }
              }
              transition={{ duration: 0.45 }}
              style={{
                textAlign: 'center',
                marginBottom: '1.35rem',
              }}
            >
              <span
                style={{
                  display: 'inline-block',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  letterSpacing: isRtl ? 0 : '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--tpl-accent-gold, #B69A72)',
                  marginBottom: '0.35rem',
                }}
              >
                {guest
                  ? isRtl
                    ? `دعوة خاصة إلى ${guest.fullName}`
                    : `POUR ${guest.fullName}`
                  : isRtl
                    ? 'دعوة زفاف خاصة'
                    : activeLang === 'en'
                      ? 'YOU ARE CORDIALLY INVITED'
                      : 'VOUS ÊTES CORDIALEMENT INVITÉ(E)'}
              </span>
              {activeGroupName && (
                <div
                  style={{
                    fontSize: '0.74rem',
                    color: 'var(--tpl-ink-secondary, #6E675F)',
                  }}
                >
                  {activeGroupName}
                </div>
              )}
            </motion.div>

            {/* CINEMA-GRADE 3D ENVELOPE / ROYAL GATEFOLD / VELLUM / VELVET / SIDI BOU SAÏD DOOR */}
            <LuxuryEnvelope3D
              type={project.designOverrides?.envelopeType || template.envelope.type}
              stage={stage}
              envelopeColor={envColor}
              waxSealColor={sealColor}
              monogramInitials={project.coupleOrHostNames.monogramInitials}
              primaryTitle={currentContent.primaryTitle}
              familyLine={
                currentContent.familyBrideLine && currentContent.familyGroomLine
                  ? `${currentContent.familyBrideLine} & ${currentContent.familyGroomLine}`
                  : undefined
              }
              dateCityLine={
                primaryEvent
                  ? `${formatDate(primaryEvent.dateIso)} • ${primaryEvent.city}`
                  : undefined
              }
              showBismillah={project.blessingHeaderStyle === 'bismillah-gold'}
              onOpen={handleOpenEnvelope}
            />

            {/* Editorial Cinzel "TAP TO OPEN" + Delicate Chevron (Inspired by The Sacred Garden) */}
            <motion.button
              type="button"
              onClick={handleOpenEnvelope}
              animate={
                stage === 'opening'
                  ? { opacity: 0, y: 12 }
                  : { opacity: [0.5, 1, 0.5], y: 0 }
              }
              transition={
                stage === 'opening'
                  ? { duration: 0.35 }
                  : { duration: 2.5, repeat: Infinity }
              }
              style={{
                marginTop: '2.3rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.45rem',
                color: '#7A5B3E',
              }}
            >
              <span
                style={{
                  width: '9px',
                  height: '9px',
                  borderRight: '1.5px solid rgba(140, 100, 60, 0.7)',
                  borderTop: '1.5px solid rgba(140, 100, 60, 0.7)',
                  transform: 'rotate(-45deg)',
                }}
              />
              <span
                style={{
                  fontFamily: 'var(--tpl-font-heading, serif)',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  letterSpacing: isRtl ? 0 : '0.26em',
                  textTransform: 'uppercase',
                }}
              >
                {isRtl
                  ? 'اضغط لفتح الظرف'
                  : activeLang === 'en'
                    ? 'TAP TO OPEN'
                    : 'TOUCHER POUR OUVRIR'}
              </span>
            </motion.button>
          </motion.div>
        ) : (
          /* =================================================================
             STAGE 3: INTERACTIVE MINI-WEBSITE (Framer Motion Staggered Reveal)
             ================================================================= */
          <motion.div
            key="mini-site-stage"
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            style={{
              maxWidth: '540px',
              margin: '0 auto',
              padding: '0.5rem 1.1rem 3rem',
            }}
          >
            <div
              style={{
                position: 'relative',
                border: '1px solid var(--tpl-accent-gold, #B69A72)',
                borderRadius: '22px',
                padding: '2.5rem 1.45rem 2.2rem',
                backgroundColor: 'var(--tpl-bg-card, #FFFFFF)',
                backgroundImage:
                  'linear-gradient(180deg, rgba(255,255,255,0.05) 0%, rgba(0,0,0,0.03) 100%)',
                boxShadow:
                  '0 24px 60px rgba(15, 23, 42, 0.14), inset 0 0 0 6px var(--tpl-bg-card, #FFFFFF), inset 0 0 0 7px rgba(182, 154, 114, 0.42)',
                overflow: 'hidden',
              }}
            >
              {/* 4 Ornamental Filigree Gold Corners on the Poster ("L'Affiche") */}
              {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
                <svg
                  key={corner}
                  width="42"
                  height="42"
                  viewBox="0 0 42 42"
                  fill="none"
                  style={{
                    position: 'absolute',
                    top: corner.startsWith('t') ? '12px' : undefined,
                    bottom: corner.startsWith('b') ? '12px' : undefined,
                    left: corner.endsWith('l') ? '12px' : undefined,
                    right: corner.endsWith('r') ? '12px' : undefined,
                    transform:
                      corner === 'tr'
                        ? 'scaleX(-1)'
                        : corner === 'bl'
                          ? 'scaleY(-1)'
                          : corner === 'br'
                            ? 'scale(-1)'
                            : undefined,
                    opacity: 0.72,
                    pointerEvents: 'none',
                  }}
                >
                  <path
                    d="M2 38V14C2 7.37258 7.37258 2 14 2H38M8 28V15C8 11.134 11.134 8 15 8H28"
                    stroke="var(--tpl-accent-gold, #B69A72)"
                    strokeWidth="1.2"
                    strokeLinecap="round"
                  />
                  <circle cx="14" cy="14" r="2.2" fill="var(--tpl-accent-gold, #B69A72)" />
                </svg>
              ))}
              {orderedSections.map((sec) => {
                switch (sec.type) {
                  /* 1. BLESSING / BISMILLAH HEADER */
                  case 'blessing-header':
                    if (project.blessingHeaderStyle === 'none') return null;
                    return (
                      <section
                        key="blessing-header"
                        style={{ textAlign: 'center', marginBottom: '2.2rem' }}
                      >
                        {project.blessingHeaderStyle === 'bismillah-gold' && (
                          <div
                            dir="rtl"
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              width: '100%',
                              overflow: 'hidden',
                              marginBottom: '0.65rem',
                            }}
                          >
                            {/* Ornamental Top Crown SVG */}
                            <svg
                              width="150"
                              height="22"
                              viewBox="0 0 150 22"
                              fill="none"
                              style={{ marginBottom: '0.25rem', opacity: 0.85 }}
                            >
                              <path
                                d="M75 2L81 10H140M75 2L69 10H10M75 2V18M55 14C62 10 68 10 75 18C82 10 88 10 95 14"
                                stroke="var(--tpl-accent-gold, #B69A72)"
                                strokeWidth="1.3"
                                strokeLinecap="round"
                              />
                            </svg>
                            <div
                              style={{
                                fontFamily: "'Aref Ruqaa', 'Amiri', serif",
                                fontSize: '1.65rem',
                                fontWeight: 700,
                                color: 'var(--tpl-accent-gold, #B69A72)',
                                lineHeight: 1.5,
                                textAlign: 'center',
                                paddingInline: '0.5rem',
                                maxWidth: '100%',
                              }}
                            >
                              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                            </div>
                          </div>
                        )}
                        {currentContent.blessingQuote && (
                          <p
                            style={{
                              fontFamily: 'var(--tpl-font-heading, serif)',
                              fontStyle: 'italic',
                              fontSize: '1.03rem',
                              color: 'var(--tpl-ink-secondary, #6E675F)',
                              maxWidth: '430px',
                              margin: '0 auto 0.9rem',
                              lineHeight: 1.65,
                            }}
                          >
                            {currentContent.blessingQuote}
                          </p>
                        )}
                        <div
                          style={{
                            color: 'var(--tpl-accent-gold, #B69A72)',
                            fontSize: '0.9rem',
                          }}
                        >
                          ─── ✦ ───
                        </div>
                      </section>
                    );

                  /* 2. HERO COUPLE & FAMILIES */
                  case 'hero-couple':
                    return (
                      <section
                        key="hero-couple"
                        style={{ textAlign: 'center', marginBottom: '2.4rem' }}
                      >
                        {(currentContent.familyBrideLine ||
                          currentContent.familyGroomLine) && (
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexWrap: 'wrap',
                              gap: '0.6rem',
                              fontSize: '0.84rem',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              color: 'var(--tpl-accent-gold, #B69A72)',
                              marginBottom: '0.85rem',
                            }}
                          >
                            <span>{currentContent.familyBrideLine}</span>
                            <span>&amp;</span>
                            <span>{currentContent.familyGroomLine}</span>
                          </div>
                        )}

                        {guest && (
                          <div
                            style={{
                              display: 'inline-block',
                              padding: '0.35rem 1rem',
                              marginBottom: '0.8rem',
                              borderRadius: '999px',
                              background: 'rgba(182, 154, 114, 0.15)',
                              fontWeight: 700,
                              fontSize: '0.86rem',
                            }}
                          >
                            {isRtl
                              ? `مرحباً بكم : ${guest.fullName}`
                              : `Cher(e) ${guest.fullName}`}
                          </div>
                        )}

                        <p
                          style={{
                            fontSize: '0.93rem',
                            color: 'var(--tpl-ink-secondary, #6E675F)',
                            maxWidth: '390px',
                            margin: '0 auto 0.75rem',
                          }}
                        >
                          {currentContent.invitationIntroText}
                        </p>

                        <h1
                          style={{
                            fontFamily: 'var(--tpl-font-heading, serif)',
                            fontSize: `${((project.designOverrides?.headingScalePercent || 100) / 100) * 2.65}rem`,
                            fontWeight: 700,
                            margin: '0.35rem 0 1.25rem',
                            lineHeight: 1.15,
                          }}
                        >
                          {currentContent.primaryTitle}
                        </h1>

                        {project.coverPhotoUrl && (
                          <div
                            style={{
                              position: 'relative',
                              width: '100%',
                              maxWidth: '300px',
                              margin: '0 auto 2.1rem',
                              padding: '7px',
                              borderRadius: '165px 165px 20px 20px',
                              border: '1px solid var(--tpl-accent-gold, #B69A72)',
                              background: 'var(--tpl-bg-card, #FFFFFF)',
                              boxShadow: '0 20px 44px rgba(41, 31, 20, 0.14)',
                            }}
                          >
                            <div
                              style={{
                                width: '100%',
                                height: '355px',
                                borderRadius: '158px 158px 14px 14px',
                                overflow: 'hidden',
                                border: '2px solid var(--tpl-accent-gold, #B69A72)',
                                position: 'relative',
                              }}
                            >
                              <img
                                src={project.coverPhotoUrl}
                                alt={currentContent.primaryTitle}
                                style={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                }}
                              />
                              <div
                                style={{
                                  position: 'absolute',
                                  inset: 0,
                                  background:
                                    'linear-gradient(180deg, rgba(0,0,0,0) 65%, rgba(28, 22, 16, 0.28) 100%)',
                                  pointerEvents: 'none',
                                }}
                              />
                            </div>

                            {/* Floating Gold Monogram Crest Medallion Overlapping Arch Base */}
                            <div
                              style={{
                                position: 'absolute',
                                bottom: '-22px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: '54px',
                                height: '54px',
                                borderRadius: '50%',
                                background:
                                  'linear-gradient(135deg, #DFC69C 0%, #B69A72 52%, #8F7147 100%)',
                                border: '3px solid var(--tpl-bg-card, #FFFFFF)',
                                boxShadow: '0 8px 20px rgba(41, 31, 20, 0.22)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontFamily: 'var(--tpl-font-heading, serif)',
                                fontSize: '0.88rem',
                                fontWeight: 700,
                                color: '#1C1A17',
                              }}
                            >
                              {project.coupleOrHostNames.monogramInitials}
                            </div>
                          </div>
                        )}

                        {primaryEvent && (
                          <div
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: '1rem',
                              padding: '0.68rem 1.45rem',
                              marginTop: '0.35rem',
                              borderTop: '1px solid var(--tpl-accent-gold, #B69A72)',
                              borderBottom: '1px solid var(--tpl-accent-gold, #B69A72)',
                              fontFamily: 'var(--tpl-font-heading, serif)',
                              fontSize: '0.96rem',
                              fontWeight: 600,
                              letterSpacing: isRtl ? 0 : '0.09em',
                              textTransform: 'uppercase',
                              color: 'var(--tpl-ink-primary, #292724)',
                            }}
                          >
                            <span>{formatDate(primaryEvent.dateIso)}</span>
                            <span
                              style={{
                                width: '1px',
                                height: '16px',
                                background: 'var(--tpl-accent-gold, #B69A72)',
                                opacity: 0.7,
                              }}
                            />
                            <span style={{ color: 'var(--tpl-accent-gold, #B69A72)' }}>
                              {primaryEvent.city}
                            </span>
                          </div>
                        )}
                      </section>
                    );

                  /* 3. LIVE COUNTDOWN (Memoized — ticks every 1s without re-rendering InvitationRenderer) */
                  case 'countdown':
                    return (
                      <LiveCountdown
                        key="countdown"
                        dateIso={primaryEvent?.dateIso}
                        startTime={primaryEvent?.startTime}
                        activeLang={activeLang}
                      />
                    );

                  /* 4. MULTI-EVENT TIMELINE (FILTERED BY AUDIENCE GROUP!) */
                  case 'events-timeline':
                    return (
                      <section
                        key="events-timeline"
                        style={{ textAlign: 'center', marginBottom: '2.4rem' }}
                      >
                        <div
                          style={{
                            color: 'var(--tpl-accent-gold, #B69A72)',
                            marginBottom: '0.6rem',
                          }}
                        >
                          ─── ❖ ───
                        </div>
                        <h2
                          style={{
                            fontFamily: 'var(--tpl-font-heading, serif)',
                            fontSize: '1.85rem',
                            marginBottom: '0.45rem',
                          }}
                        >
                          {isRtl
                            ? 'برنامج الاحتفالات'
                            : activeLang === 'en'
                              ? 'Celebration Schedule'
                              : 'Programme des Cérémonies'}
                        </h2>
                        <p
                          style={{
                            fontSize: '0.84rem',
                            color: 'var(--tpl-ink-secondary)',
                            marginBottom: '1.15rem',
                          }}
                        >
                          {isRtl
                            ? 'يسعدنا تشريفكم لنا في المواعيد التالية:'
                            : 'Nous avons le plaisir de vous convier aux événements suivants :'}
                        </p>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '1.05rem',
                          }}
                        >
                          {filteredEvents.map((ev, idx) => (
                            <article
                              key={ev.id}
                              style={{
                                textAlign: 'start',
                                padding: '1.35rem',
                                borderRadius: '16px',
                                border:
                                  '1px solid var(--tpl-border-ornament, #E8DDCE)',
                                background: 'var(--tpl-bg-primary, #FAF8F4)',
                              }}
                            >
                              <div
                                style={{
                                  fontSize: '0.72rem',
                                  fontWeight: 700,
                                  color: 'var(--tpl-accent-gold, #B69A72)',
                                }}
                              >
                                0{idx + 1}
                              </div>
                              <h3
                                style={{
                                  fontFamily: 'var(--tpl-font-heading, serif)',
                                  fontSize: '1.42rem',
                                  marginBottom: '0.45rem',
                                }}
                              >
                                {getLocalized(ev.titleI18n)}
                              </h3>
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '0.9rem',
                                  fontSize: '0.84rem',
                                  fontWeight: 600,
                                  color: 'var(--tpl-accent-gold, #B69A72)',
                                  marginBottom: '0.6rem',
                                }}
                              >
                                <span>🗓️ {formatDate(ev.dateIso)}</span>
                                <span>
                                  ⏰ {ev.startTime}
                                  {ev.endTime ? ` — ${ev.endTime}` : ''}
                                </span>
                              </div>
                              <div>
                                <strong style={{ display: 'block', fontSize: '0.94rem' }}>
                                  {ev.venueName}
                                </strong>
                                <span
                                  style={{
                                    fontSize: '0.83rem',
                                    color: 'var(--tpl-ink-secondary)',
                                  }}
                                >
                                  {ev.address}, {ev.city}
                                </span>
                              </div>

                              {ev.dressCodeI18n && (
                                <div
                                  style={{
                                    marginTop: '0.65rem',
                                    display: 'inline-block',
                                    fontSize: '0.77rem',
                                    padding: '0.25rem 0.7rem',
                                    borderRadius: '6px',
                                    background: 'rgba(182, 154, 114, 0.14)',
                                  }}
                                >
                                  ✨ {getLocalized(ev.dressCodeI18n)}
                                </div>
                              )}

                              <div
                                style={{
                                  marginTop: '0.95rem',
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '0.5rem',
                                }}
                              >
                                {ev.googleMapsUrl && (
                                  <a
                                    href={ev.googleMapsUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.35rem',
                                      fontSize: '0.78rem',
                                      fontWeight: 600,
                                      padding: '0.45rem 0.88rem',
                                      borderRadius: '999px',
                                      textDecoration: 'none',
                                      border:
                                        '1px solid var(--tpl-accent-gold, #B69A72)',
                                      color: 'var(--tpl-ink-primary)',
                                    }}
                                  >
                                    <MapPin size={13} />
                                    {isRtl ? 'Google Maps' : 'Google Maps'}
                                  </a>
                                )}
                                {(ev.wazeUrl || ev.venueName) && (
                                  <a
                                    href={
                                      ev.wazeUrl ||
                                      `https://waze.com/ul?q=${encodeURIComponent(
                                        `${ev.venueName}, ${ev.city}`
                                      )}&navigate=yes`
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.35rem',
                                      fontSize: '0.78rem',
                                      fontWeight: 600,
                                      padding: '0.45rem 0.88rem',
                                      borderRadius: '999px',
                                      textDecoration: 'none',
                                      border:
                                        '1px solid var(--tpl-accent-gold, #B69A72)',
                                      background: 'rgba(182, 154, 114, 0.1)',
                                      color: 'var(--tpl-ink-primary)',
                                    }}
                                  >
                                    <Navigation size={13} />
                                    {isRtl ? 'التنقل عبر Waze' : 'Waze GPS'}
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => downloadIcs(ev)}
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '0.35rem',
                                    fontSize: '0.78rem',
                                    fontWeight: 600,
                                    padding: '0.45rem 0.88rem',
                                    borderRadius: '999px',
                                    border:
                                      '1px solid var(--tpl-accent-gold, #B69A72)',
                                    background: 'transparent',
                                    color: 'var(--tpl-ink-primary)',
                                    cursor: 'pointer',
                                  }}
                                >
                                  <Calendar size={13} />
                                  {isRtl ? 'إضافة للتقويم' : 'Calendrier (.ics)'}
                                </button>
                              </div>
                            </article>
                          ))}
                        </div>
                      </section>
                    );

                  /* 5. STORY QUOTE */
                  case 'story-quote':
                    if (!currentContent.storyText) return null;
                    return (
                      <section
                        key="story-quote"
                        style={{ textAlign: 'center', marginBottom: '2.4rem' }}
                      >
                        <blockquote
                          style={{
                            fontFamily: 'var(--tpl-font-heading, serif)',
                            fontStyle: 'italic',
                            fontSize: '1.14rem',
                            padding: '1.25rem',
                            borderInlineStart:
                              '3px solid var(--tpl-accent-gold, #B69A72)',
                            background: 'var(--tpl-bg-primary, #FAF8F4)',
                            borderRadius: '12px',
                          }}
                        >
                          « {currentContent.storyText} »
                        </blockquote>
                      </section>
                    );

                  /* 6. SMART RSVP FORM */
                  case 'rsvp-form':
                    if (!project.rsvpConfig?.enabled) return null;
                    return (
                      <section
                        key="rsvp-form"
                        style={{ textAlign: 'center', marginBottom: '2.4rem' }}
                      >
                        <div
                          style={{
                            color: 'var(--tpl-accent-gold, #B69A72)',
                            marginBottom: '0.5rem',
                          }}
                        >
                          ─── ✦ ───
                        </div>
                        <h2
                          style={{
                            fontFamily: 'var(--tpl-font-heading, serif)',
                            fontSize: '1.85rem',
                            marginBottom: '0.35rem',
                          }}
                        >
                          {isRtl
                            ? 'تأكيد الحضور (RSVP)'
                            : activeLang === 'en'
                              ? 'Kindly Respond (RSVP)'
                              : 'Confirmez Votre Présence'}
                        </h2>
                        {currentContent.rsvpDeadlineText && (
                          <p
                            style={{
                              fontSize: '0.84rem',
                              color: 'var(--tpl-ink-secondary)',
                              marginBottom: '1.1rem',
                            }}
                          >
                            {currentContent.rsvpDeadlineText}
                          </p>
                        )}

                        {rsvpDone ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            style={{
                              padding: '1.75rem 1.2rem',
                              borderRadius: '16px',
                              background: 'rgba(43, 97, 66, 0.12)',
                              border: '1px solid rgba(43, 97, 66, 0.35)',
                            }}
                          >
                            <div
                              style={{
                                width: '44px',
                                height: '44px',
                                borderRadius: '50%',
                                background: '#2B6142',
                                color: '#fff',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginBottom: '0.6rem',
                              }}
                            >
                              <Check size={22} />
                            </div>
                            <h3 style={{ marginBottom: '0.35rem' }}>
                              {isRtl
                                ? 'شكراً لكم! تم تسجيل ردكم بنجاح.'
                                : 'Merci ! Votre confirmation a bien été enregistrée.'}
                            </h3>
                          </motion.div>
                        ) : (
                          <form
                            onSubmit={handleRsvpSubmit}
                            style={{
                              textAlign: 'start',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.9rem',
                              background: 'var(--tpl-bg-primary, #FAF8F4)',
                              padding: '1.35rem',
                              borderRadius: '16px',
                              border:
                                '1px solid var(--tpl-border-ornament, #E8DDCE)',
                            }}
                          >
                            <div>
                              <label className="form-label">
                                {isRtl
                                  ? 'الاسم الكامل (أو اسم العائلة) *'
                                  : 'Votre Nom & Prénom (ou Famille) *'}
                              </label>
                              <input
                                className="form-control"
                                value={guestName}
                                onChange={(e) => setGuestName(e.target.value)}
                                required
                                placeholder={
                                  isRtl
                                    ? 'مثال: الدكتور كريم منصور وعائلته'
                                    : 'Ex: Dr. Karim Mansour & Amira'
                                }
                              />
                            </div>

                            <div>
                              <label className="form-label">
                                {isRtl
                                  ? 'رقم الهاتف (واتساب)'
                                  : 'Téléphone (WhatsApp)'}
                              </label>
                              <input
                                className="form-control"
                                value={guestPhone}
                                onChange={(e) => setGuestPhone(e.target.value)}
                                placeholder="+216 / +33 ..."
                              />
                            </div>

                            <div
                              style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '0.55rem',
                              }}
                            >
                              <button
                                type="button"
                                onClick={() => setRsvpStatus('confirmed')}
                                style={{
                                  padding: '0.65rem',
                                  borderRadius: '10px',
                                  border: '1px solid var(--tpl-accent-gold)',
                                  background:
                                    rsvpStatus === 'confirmed'
                                      ? 'var(--tpl-accent-gold, #B69A72)'
                                      : 'transparent',
                                  color:
                                    rsvpStatus === 'confirmed'
                                      ? '#1C1A17'
                                      : 'var(--tpl-ink-primary)',
                                  fontWeight: 700,
                                  fontSize: '0.82rem',
                                  cursor: 'pointer',
                                }}
                              >
                                ✓{' '}
                                {isRtl
                                  ? 'سأحضر بكل سرور'
                                  : 'J’assisterai avec joie'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setRsvpStatus('declined')}
                                style={{
                                  padding: '0.65rem',
                                  borderRadius: '10px',
                                  border:
                                    '1px solid var(--tpl-border-ornament, #E8DDCE)',
                                  background:
                                    rsvpStatus === 'declined'
                                      ? '#9E3B3B'
                                      : 'transparent',
                                  color:
                                    rsvpStatus === 'declined'
                                      ? '#fff'
                                      : 'var(--tpl-ink-primary)',
                                  fontWeight: 700,
                                  fontSize: '0.82rem',
                                  cursor: 'pointer',
                                }}
                              >
                                ✕{' '}
                                {isRtl
                                  ? 'أعتذر عن الحضور'
                                  : 'Ne pourra pas assister'}
                              </button>
                            </div>

                            {rsvpStatus === 'confirmed' && (
                              <>
                                {filteredEvents.length > 1 && (
                                  <div>
                                    <label className="form-label">
                                      {isRtl
                                        ? 'السهرات التي ستحضرونها:'
                                        : 'Cérémonies auxquelles vous assisterez :'}
                                    </label>
                                    <div
                                      style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: '0.4rem',
                                      }}
                                    >
                                      {filteredEvents.map((ev) => (
                                        <label
                                          key={ev.id}
                                          style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem',
                                            fontSize: '0.85rem',
                                            cursor: 'pointer',
                                          }}
                                        >
                                          <input
                                            type="checkbox"
                                            checked={selectedEvents.includes(ev.id)}
                                            onChange={() =>
                                              setSelectedEvents((prev) =>
                                                prev.includes(ev.id)
                                                  ? prev.filter((x) => x !== ev.id)
                                                  : [...prev, ev.id]
                                              )
                                            }
                                          />
                                          <span>
                                            {getLocalized(ev.titleI18n)} (
                                            {formatDate(ev.dateIso)})
                                          </span>
                                        </label>
                                      ))}
                                    </div>
                                  </div>
                                )}

                                <div
                                  style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: '0.65rem',
                                  }}
                                >
                                  <div>
                                    <label className="form-label">
                                      {isRtl ? 'عدد البالغين' : 'Adultes'}
                                    </label>
                                    <select
                                      className="form-control"
                                      value={adultsCount}
                                      onChange={(e) =>
                                        setAdultsCount(Number(e.target.value))
                                      }
                                    >
                                      {Array.from(
                                        { length: maxAllowedAdults },
                                        (_, i) => i + 1
                                      ).map((n) => (
                                        <option key={n} value={n}>
                                          {n}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div>
                                    <label className="form-label">
                                      {isRtl ? 'الأطفال' : 'Enfants'}
                                    </label>
                                    <select
                                      className="form-control"
                                      value={childrenCount}
                                      onChange={(e) =>
                                        setChildrenCount(Number(e.target.value))
                                      }
                                    >
                                      {[0, 1, 2, 3, 4].map((c) => (
                                        <option key={c} value={c}>
                                          {c}
                                        </option>
                                      ))}
                                    </select>
                                  </div>
                                </div>
                              </>
                            )}

                            <div>
                              <label className="form-label">
                                {isRtl
                                  ? 'كلمة تهنئة للعروسين (كتاب الذكريات)'
                                  : 'Un mot doux ou vœux de Mabrouk aux mariés'}
                              </label>
                              <textarea
                                className="form-control"
                                rows={2}
                                value={wishMessage}
                                onChange={(e) => setWishMessage(e.target.value)}
                                placeholder={
                                  isRtl
                                    ? 'ألف مبروك بالرفاه والبنين...'
                                    : 'Inchallah Mabrouk ! Tous nos vœux de bonheur...'
                                }
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={submittingRsvp}
                              style={{
                                width: '100%',
                                padding: '0.82rem',
                                borderRadius: '999px',
                                border: 'none',
                                background: 'var(--tpl-accent-gold, #B69A72)',
                                color: '#1C1A17',
                                fontWeight: 700,
                                fontSize: '0.92rem',
                                cursor: 'pointer',
                              }}
                            >
                              {submittingRsvp
                                ? '...'
                                : isRtl
                                  ? 'إرسال التأكيد ✨'
                                  : 'Envoyer ma confirmation ✨'}
                            </button>
                          </form>
                        )}
                      </section>
                    );

                  /* 7. GUESTBOOK / MABROUK WISHES */
                  case 'guestbook-wishes':
                    if (!wishes || wishes.length === 0) return null;
                    return (
                      <section
                        key="guestbook-wishes"
                        style={{ textAlign: 'center', marginBottom: '2rem' }}
                      >
                        <h3
                          style={{
                            fontFamily: 'var(--tpl-font-heading, serif)',
                            fontSize: '1.3rem',
                            marginBottom: '0.85rem',
                          }}
                        >
                          {isRtl
                            ? 'كلمات المحبة والتهاني (Livre d’Or)'
                            : 'Livre d’Or & Vœux de Mabrouk'}
                        </h3>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '0.7rem',
                          }}
                        >
                          {wishes.map((w, i) => (
                            <div
                              key={w._id || i}
                              style={{
                                textAlign: 'start',
                                padding: '0.95rem 1.1rem',
                                borderRadius: '12px',
                                background: 'var(--tpl-bg-primary, #FAF8F4)',
                                border:
                                  '1px solid var(--tpl-border-ornament, #E8DDCE)',
                              }}
                            >
                              <p
                                style={{
                                  fontStyle: 'italic',
                                  fontSize: '0.88rem',
                                  marginBottom: '0.25rem',
                                }}
                              >
                                « {w.message} »
                              </p>
                              <span
                                style={{
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  color: 'var(--tpl-accent-gold, #B69A72)',
                                }}
                              >
                                — {w.guestName}
                              </span>
                            </div>
                          ))}
                        </div>
                      </section>
                    );

                  default:
                    return null;
                }
              })}

              {/* OPTIONAL WEDDING GIFT / RIB / HONEYMOON FUND MODULE */}
              {project.giftRegistry?.enabled && (
                <section
                  style={{
                    textAlign: 'center',
                    marginBottom: '2.2rem',
                    padding: '1.5rem 1.25rem',
                    borderRadius: '18px',
                    background: 'var(--tpl-bg-primary, #FAF8F4)',
                    border: '1px solid var(--tpl-border-ornament, #E8DDCE)',
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: 'rgba(182, 154, 114, 0.16)',
                      border: '1px solid rgba(182, 154, 114, 0.45)',
                      color: 'var(--tpl-accent-gold, #B69A72)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '0.7rem',
                    }}
                  >
                    <Gift size={18} strokeWidth={1.6} />
                  </div>
                  <h3
                    style={{
                      fontFamily: 'var(--tpl-font-heading, serif)',
                      fontSize: '1.38rem',
                      marginBottom: '0.45rem',
                    }}
                  >
                    {getLocalized(project.giftRegistry.titleI18n) ||
                      (isRtl ? 'هدية الزفاف' : 'Liste de Mariage & Cadeau')}
                  </h3>
                  {project.giftRegistry.messageI18n && (
                    <p
                      style={{
                        fontSize: '0.84rem',
                        color: 'var(--tpl-ink-secondary)',
                        lineHeight: 1.65,
                        marginBottom: '1rem',
                      }}
                    >
                      {getLocalized(project.giftRegistry.messageI18n)}
                    </p>
                  )}

                  {project.giftRegistry.ribOrIban && (
                    <div
                      style={{
                        padding: '0.9rem 1rem',
                        borderRadius: '12px',
                        background: 'var(--tpl-bg-card, #FFFFFF)',
                        border: '1px dashed var(--tpl-accent-gold, #B69A72)',
                        marginBottom: project.giftRegistry.externalListUrl ? '0.85rem' : 0,
                      }}
                    >
                      {project.giftRegistry.accountHolder && (
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: '0.15rem' }}>
                          {project.giftRegistry.accountHolder}
                        </div>
                      )}
                      {project.giftRegistry.bankName && (
                        <div
                          style={{
                            fontSize: '0.74rem',
                            color: 'var(--tpl-ink-secondary)',
                            marginBottom: '0.55rem',
                          }}
                        >
                          {project.giftRegistry.bankName}
                        </div>
                      )}
                      <div
                        dir="ltr"
                        style={{
                          fontFamily: 'monospace',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          letterSpacing: '0.05em',
                          padding: '0.45rem 0.65rem',
                          borderRadius: '8px',
                          background: 'rgba(182, 154, 114, 0.1)',
                          marginBottom: '0.65rem',
                          wordBreak: 'break-all',
                        }}
                      >
                        {project.giftRegistry.ribOrIban}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyRib(project.giftRegistry!.ribOrIban!)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: '0.45rem 1.05rem',
                          borderRadius: '999px',
                          border: '1px solid var(--tpl-accent-gold, #B69A72)',
                          background: copiedRib
                            ? '#2B6142'
                            : 'var(--tpl-accent-gold, #B69A72)',
                          color: copiedRib ? '#FFFFFF' : '#1C1A17',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {copiedRib ? <Check size={13} /> : <Copy size={13} />}
                        {copiedRib
                          ? isRtl
                            ? 'تم النسخ بنجاح'
                            : 'RIB / IBAN copié !'
                          : isRtl
                            ? 'نسخ رقم الحساب (RIB / IBAN)'
                            : 'Copier le RIB / IBAN'}
                      </button>
                    </div>
                  )}

                  {project.giftRegistry.externalListUrl && (
                    <a
                      href={project.giftRegistry.externalListUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.8rem',
                        fontWeight: 600,
                        color: 'var(--tpl-accent-gold, #B69A72)',
                        textDecoration: 'underline',
                      }}
                    >
                      <ExternalLink size={13} />
                      {isRtl ? 'عرض قائمة الهدايا' : 'Accéder à notre liste de mariage'}
                    </a>
                  )}
                </section>
              )}

              {/* VIRAL LUXURY FOOTER */}
              <footer
                style={{
                  marginTop: '2rem',
                  paddingTop: '1.15rem',
                  borderTop: '1px solid var(--tpl-border-ornament, #E8DDCE)',
                  textAlign: 'center',
                  fontSize: '0.75rem',
                  color: 'var(--tpl-ink-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem',
                }}
              >
                <Heart size={12} />
                <span>
                  {isRtl
                    ? 'صُممت هذه الدعوة بأناقة عبر منصة'
                    : 'Créé avec élégance sur'}{' '}
                  <strong>EVINORA</strong>
                </span>
              </footer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
