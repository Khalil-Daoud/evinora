import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  ExternalLink,
  Download,
  UserPlus,
  Send,
  Check,
  Palette,
  Eye,
  MailOpen,
  CheckCircle2,
  Users,
  UserX,
  Lock,
  Sparkles,
  QrCode,
} from 'lucide-react';
import { InvitationProject } from '../../../shared/models/invitation.models';
import { invitiniApi, GuestItem, RsvpWishItem } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useI18nCurrency } from '../context/I18nCurrencyContext';

export const CustomerDashboard: React.FC = () => {
  const { user, myProjects, authLoading, openAuthModal } = useAuth();
  const { locale, isRtl } = useI18nCurrency();
  const L = (fr: string, ar: string, en: string) =>
    locale === 'ar' ? ar : locale === 'en' ? en : fr;
  const [project, setProject] = useState<InvitationProject | null>(null);
  const [guests, setGuests] = useState<GuestItem[]>([]);
  const [rsvps, setRsvps] = useState<RsvpWishItem[]>([]);
  const [copiedCode, setCopiedCode] = useState<string>('');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [audienceGroupCode, setAudienceGroupCode] = useState('all');
  const [maxAllowedPlusOnes, setMaxAllowedPlusOnes] = useState(2);

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [downloadingQr, setDownloadingQr] = useState(false);
  const [activeTab, setActiveTab] = useState<'share' | 'guests' | 'wishes'>('share');
  const activeSlug = selectedSlug || myProjects[0]?.slug || null;

  useEffect(() => {
    if (!user || !activeSlug) {
      setProject(null);
      setGuests([]);
      setRsvps([]);
      return;
    }
    Promise.all([
      invitiniApi.getProjectBundle(activeSlug),
      invitiniApi.getGuestsAndRsvps(activeSlug),
    ]).then(([bundle, gData]) => {
      setProject(bundle.project);
      setGuests(gData.guests);
      setRsvps(gData.rsvps);
    });
  }, [user, activeSlug]);

  if (authLoading) return null;

  if (!user) {
    return (
      <div
        className="container"
        style={{
          minHeight: 'calc(100dvh - 160px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 1.5rem',
        }}
      >
        <div
          style={{
            maxWidth: '460px',
            width: '100%',
            textAlign: 'center',
            background: 'var(--surface-white)',
            border: '1px solid var(--surface-champagne)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.5rem 2rem',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <div
            style={{
              width: '54px',
              height: '54px',
              borderRadius: '50%',
              background: 'var(--surface-alabaster)',
              border: '1px solid var(--surface-champagne)',
              color: 'var(--brand-gold-deep)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1.1rem',
            }}
          >
            <Lock size={22} />
          </div>
          <h1 className="serif-title" style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>
            {L('Espace Mariés Privé', 'مساحة العروسين الخاصة', 'Private Couple Dashboard')}
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-taupe)', marginBottom: '1.65rem', lineHeight: 1.65 }}>
            {L(
              'Connectez-vous ou créez votre compte EVINORA pour gérer vos invitations, vos liens WhatsApp nominatifs et suivre les confirmations RSVP de vos invités.',
              'سجّل الدخول أو أنشئ حسابك على EVINORA لإدارة دعواتك، روابط واتساب الخاصة ومتابعة تأكيدات الحضور مباشرة.',
              'Sign in or create your EVINORA account to manage your invitations, personalized WhatsApp links, and live guest RSVPs.'
            )}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <button
              type="button"
              className="btn btn-gold"
              style={{ width: '100%' }}
              onClick={() =>
                openAuthModal(
                  L(
                    'Connectez-vous pour accéder à votre Espace Mariés privé.',
                    'سجّل الدخول للوصول إلى مساحة العروسين الخاصة بك.',
                    'Sign in to access your private Couple Dashboard.'
                  )
                )
              }
            >
              <Sparkles size={15} />
              {L('Se connecter / Créer un compte', 'تسجيل الدخول / إنشاء حساب', 'Sign In / Create Account')}
            </button>
            <Link to="/" className="btn btn-outline" style={{ width: '100%' }}>
              {L('Retour à la Collection', 'العودة إلى المجموعة', 'Back to Collection')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!activeSlug) {
    return (
      <div
        className="container"
        style={{
          minHeight: 'calc(100dvh - 160px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '3rem 1.5rem',
        }}
      >
        <div
          style={{
            maxWidth: '540px',
            width: '100%',
            textAlign: 'center',
            background: 'var(--surface-white)',
            border: '1px solid var(--surface-champagne)',
            borderRadius: 'var(--radius-lg)',
            padding: '2.6rem 2rem',
            boxShadow: 'var(--shadow-elevated)',
          }}
        >
          <div className="editorial-eyebrow" style={{ marginBottom: '0.5rem' }}>
            <span>{L('ESPACE MARIÉS', 'مساحة العروسين', 'COUPLE DASHBOARD')} • {user.fullName}</span>
          </div>
          <h1 className="serif-title" style={{ fontSize: '1.85rem', marginBottom: '0.6rem' }}>
            {L('Bienvenue sur votre espace !', 'مرحباً بك في مساحتك الخاصة!', 'Welcome to your workspace!')}
          </h1>
          <p style={{ fontSize: '0.92rem', color: 'var(--ink-taupe)', marginBottom: '1.6rem', lineHeight: 1.65 }}>
            {L(
              'Vous n’avez pas encore enregistré d’invitation. Choisissez un modèle dans la collection, personnalisez vos prénoms et cliquez sur Sauvegarder : vos statistiques réelles apparaîtront automatiquement ici.',
              'لم تقم بحفظ أي دعوة بعد. اختر تصميماً من المجموعة، عدّل الأسماء واضغط على حفظ لتظهر إحصائياتك الحقيقية هنا تلقائياً.',
              'You haven’t saved an invitation yet. Pick a design from the collection, customize your names, and click Save — your real stats will appear here automatically.'
            )}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', justifyContent: 'center' }}>
            <Link
              to="/studio/yasmine-et-mehdi?template=emeraude-velours-royal"
              className="btn btn-gold"
            >
              <Sparkles size={15} />
              {L('Créer ma première invitation', 'إنشاء أول دعوة لي', 'Create My First Invitation')}
            </Link>
            <Link to="/" className="btn btn-outline">
              {L('Parcourir les 10 modèles', 'تصفّح 10 تصاميم', 'Browse 10 Templates')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!project) return null;

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:4200';

  const getGroupShareUrl = (groupCode: string) =>
    `${origin}/i/${project.slug}?g=${groupCode}`;

  const getGuestPersonalizedUrl = (guest: GuestItem) =>
    `${origin}/i/${project.slug}?inv=${guest.uniqueToken}`;

  const getWhatsAppDeepLink = (guest: GuestItem) => {
    const couple = `${project.coupleOrHostNames.partner1} & ${project.coupleOrHostNames.partner2}`;
    const url = getGuestPersonalizedUrl(guest);
    const text = `Bonjour ${guest.fullName} ✨, nous avons l'immense joie de vous partager notre faire-part digital pour le mariage de ${couple}. Touchez le sceau de cire pour ouvrir votre invitation personnelle et confirmer votre présence : ${url}`;
    const cleanPhone = (guest.phone || '').replace(/[^0-9]/g, '');
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
  };

  const handleCopy = (url: string, key: string) => {
    navigator.clipboard?.writeText(url);
    setCopiedCode(key);
    setTimeout(() => setCopiedCode(''), 1800);
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    const created = await invitiniApi.addGuest(project.slug, {
      fullName,
      phone,
      audienceGroupCode,
      maxAllowedPlusOnes,
    });
    setGuests((prev) => [created, ...prev]);
    setFullName('');
    setPhone('');
  };

  const handleExportCsv = () => {
    const statusLabel = (s: string) =>
      s === 'confirmed' ? 'Confirmé' : s === 'declined' ? 'Décliné' : 'En attente';
    const esc = (v: string | number | undefined) =>
      `"${String(v ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;

    const seenNames = new Set<string>();
    const dataRows: string[][] = [];

    // 1. Nominative guests
    guests.forEach((g) => {
      seenNames.add(g.fullName.trim().toLowerCase());
      const matchingRsvp = rsvps.find(
        (r) => r.guestName.trim().toLowerCase() === g.fullName.trim().toLowerCase()
      );
      dataRows.push([
        esc(g.fullName),
        esc(g.phone || ''),
        esc(g.audienceGroupCode),
        esc(statusLabel(g.rsvpStatus)),
        String(g.confirmedAdults || 0),
        String(g.confirmedChildren || 0),
        esc(g.qrCodeToken || ''),
        esc(matchingRsvp?.message || ''),
      ]);
    });

    // 2. Public RSVPs (submitted via group link without nominative entry)
    rsvps.forEach((r) => {
      const key = r.guestName.trim().toLowerCase();
      if (seenNames.has(key)) return;
      seenNames.add(key);
      dataRows.push([
        esc(r.guestName),
        esc(''),
        esc(r.audienceGroupCode || 'all'),
        esc(statusLabel(r.status)),
        String(r.adultsCount || 0),
        String(r.childrenCount || 0),
        esc('Lien public'),
        esc(r.message || ''),
      ]);
    });

    const sumAdults = dataRows.reduce((acc, row) => acc + (Number(row[4]) || 0), 0);
    const sumChildren = dataRows.reduce((acc, row) => acc + (Number(row[5]) || 0), 0);

    const rows = [
      [
        'Nom Complet',
        'Téléphone WhatsApp',
        'Groupe',
        'Statut RSVP',
        'Adultes Confirmés',
        'Enfants Confirmés',
        'Pass QR',
        'Message / Vœux',
      ],
      ...dataRows,
      ['TOTAL CONFIRMÉS', '', '', '', String(sumAdults), String(sumChildren), `Total: ${sumAdults + sumChildren} pers.`, ''],
    ];

    // UTF-8 BOM + semicolon delimiter so Microsoft Excel opens French accents & Arabic cleanly!
    const csv = '\uFEFF' + rows.map((r) => r.join(';')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `evinora-invites-${project.slug}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const officialInviteUrl = `${origin}/i/${project.slug}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=420x420&color=0F1F3D&bgcolor=FFFDF9&margin=10&format=png&data=${encodeURIComponent(officialInviteUrl)}`;

  const handleDownloadQrCard = async () => {
    setDownloadingQr(true);
    try {
      const couple = project.coupleOrHostNames.partner2
        ? `${project.coupleOrHostNames.partner1} & ${project.coupleOrHostNames.partner2}`
        : project.coupleOrHostNames.partner1;

      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1180;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Royal Ivory Background
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(0, 0, 900, 1180);

      // Outer Royal Navy Frame
      ctx.strokeStyle = '#0F1F3D';
      ctx.lineWidth = 14;
      ctx.strokeRect(32, 32, 836, 1116);

      // Inner Champagne Gold Filigree Frame
      ctx.strokeStyle = '#C9A66B';
      ctx.lineWidth = 3;
      ctx.strokeRect(54, 54, 792, 1072);

      // Header Eyebrow
      ctx.fillStyle = '#9A7B48';
      ctx.font = '600 22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('INVITATION DIGITALE • EVINORA', 450, 138);

      // Couple Names
      ctx.fillStyle = '#0F1F3D';
      ctx.font = '600 58px Georgia, serif';
      ctx.fillText(couple, 450, 224);

      // Decorative Gold Divider
      ctx.strokeStyle = '#C9A66B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(310, 265);
      ctx.lineTo(590, 265);
      ctx.stroke();

      // Load QR Code Image with CORS
      const qrImg = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = qrImageUrl;
      });

      // QR Gold Border Box
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(210, 320, 480, 480);
      ctx.strokeStyle = '#C9A66B';
      ctx.lineWidth = 4;
      ctx.strokeRect(210, 320, 480, 480);
      ctx.drawImage(qrImg, 232, 342, 436, 436);

      // Call to Action
      ctx.fillStyle = '#0F1F3D';
      ctx.font = '600 30px Georgia, serif';
      ctx.fillText('Scannez pour ouvrir notre invitation', 450, 888);

      ctx.fillStyle = '#5A687E';
      ctx.font = '400 24px sans-serif';
      ctx.fillText('Programme • Localisation GPS • Confirmation RSVP', 450, 938);

      ctx.fillStyle = '#9A7B48';
      ctx.font = '600 20px monospace';
      ctx.fillText(officialInviteUrl.replace(/^https?:\/\//, ''), 450, 1045);

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `carte-qr-${project.slug}.png`;
      a.click();
    } catch {
      // Fallback: open raw QR image if CORS fails on browser
      window.open(qrImageUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setDownloadingQr(false);
    }
  };

  // Live-computed RSVP metrics directly from real RSVPs (never stuck at 0!)
  const rsvpAdults = rsvps
    .filter((r) => r.status === 'confirmed')
    .reduce((acc, r) => acc + (Number(r.adultsCount) || 1), 0);
  const rsvpChildren = rsvps
    .filter((r) => r.status === 'confirmed')
    .reduce((acc, r) => acc + (Number(r.childrenCount) || 0), 0);
  const rsvpDeclined = rsvps.filter((r) => r.status === 'declined').length;

  const liveAdults = Math.max(project.stats?.confirmedAdults || 0, rsvpAdults);
  const liveChildren = Math.max(project.stats?.confirmedChildren || 0, rsvpChildren);
  const liveDeclined = Math.max(project.stats?.declinedCount || 0, rsvpDeclined);
  const liveOpens = Math.max(project.stats?.uniqueOpens || 0, rsvps.length);
  const liveViews = Math.max(project.stats?.views || 0, liveOpens);

  const totalConfirmed = liveAdults + liveChildren;
  const responseDenominator = Math.max(1, liveOpens);
  const confirmationRate = Math.min(100, Math.round((totalConfirmed / responseDenominator) * 100));

  return (
    <div className="container" dir={isRtl ? 'rtl' : 'ltr'} style={{ padding: '2.5rem 1.5rem 5rem' }}>
      {/* MY CREATED INVITATIONS SWITCHER */}
      {myProjects.length > 0 && (
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            marginBottom: '1.25rem',
            padding: '0.85rem 1.15rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--surface-white)',
            border: '1px solid var(--surface-champagne)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--ink-taupe)' }}>
              {L('Mes invitations', 'دعواتي', 'My invitations')} ({myProjects.length}) :
            </span>
            {myProjects.map((p) => {
              const isCurrent = p.slug === activeSlug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setSelectedSlug(p.slug)}
                  style={{
                    border: isCurrent
                      ? '1px solid var(--ink-charcoal)'
                      : '1px solid var(--surface-champagne)',
                    background: isCurrent ? 'var(--ink-charcoal)' : 'var(--surface-ivory)',
                    color: isCurrent ? '#FAF8F4' : 'var(--ink-charcoal)',
                    borderRadius: '999px',
                    padding: '0.32rem 0.8rem',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  {p.coupleOrHostNames.partner1}
                  {p.coupleOrHostNames.partner2 ? ` & ${p.coupleOrHostNames.partner2}` : ''} (
                  {p.status === 'published' ? 'Publié' : 'Brouillon'})
                </button>
              );
            })}
          </div>
          <Link
            to="/studio/yasmine-et-mehdi?template=emeraude-velours-royal"
            className="btn btn-outline btn-sm"
          >
            {L('+ Nouvelle invitation', '+ دعوة جديدة', '+ New Invitation')}
          </Link>
        </div>
      )}

      {/* LUXURY EDITORIAL HEADER */}
      <div
        className="paper-grain-bg"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1.25rem',
          marginBottom: '2rem',
          padding: '1.85rem 2rem',
          borderRadius: 'var(--radius-lg)',
          background: 'linear-gradient(135deg, #FFFFFF 0%, #EDF3FA 100%)',
          border: '1px solid var(--surface-champagne)',
          boxShadow: 'var(--shadow-soft)',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="editorial-eyebrow" style={{ marginBottom: '0.45rem' }}>
            <span>{L('ESPACE MARIÉS & SUIVI RSVP', 'مساحة العروسين ومتابعة الحضور', 'COUPLE DASHBOARD & LIVE RSVP')}</span>
          </div>
          <h1 className="serif-title" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.35rem)', margin: '0 0 0.25rem' }}>
            {project.coupleOrHostNames.partner1}{' '}
            <span className="editorial-italic">&amp;</span>{' '}
            {project.coupleOrHostNames.partner2}
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-taupe)' }}>
            Lien officiel :{' '}
            <Link
              to={`/i/${project.slug}`}
              target="_blank"
              style={{ color: 'var(--brand-gold-deep)', fontWeight: 600 }}
            >
              {officialInviteUrl.replace(/^https?:\/\//, '')}
            </Link>{' '}
            • Édition <strong>{project.planTier.toUpperCase()}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', position: 'relative', zIndex: 1 }}>
          <Link to={`/studio/${project.slug}`} className="btn btn-outline">
            <Palette size={15} />
            {L('Modifier le Faire-Part', 'تعديل الدعوة', 'Edit Invitation')}
          </Link>
          <Link to={`/i/${project.slug}`} target="_blank" className="btn btn-gold">
            <Eye size={15} />
            {L('Ouvrir l’Invitation', 'فتح الدعوة', 'Open Invitation')}
          </Link>
        </div>
      </div>

      {/* KPI STATISTICS (4-col Desktop / 2x2 Smooth Grid Mobile) */}
      <div className="dashboard-kpi-grid">
        <div className="dashboard-kpi-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-taupe)' }}>
              Ouvertures de l’Enveloppe
            </span>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--surface-alabaster)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--brand-gold-deep)',
              }}
            >
              <MailOpen size={15} strokeWidth={1.7} />
            </span>
          </div>
          <strong className="serif-title" style={{ display: 'block', fontSize: '2.3rem', lineHeight: 1.1 }}>
            {liveOpens}
          </strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            {liveViews} vues totales
          </span>
        </div>

        <div
          className="dashboard-kpi-card"
          style={{
            background: 'linear-gradient(155deg, #F4FAF6 0%, #EBF3EE 100%)',
            borderColor: 'rgba(43, 97, 66, 0.32)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--status-confirmed-ink)' }}>
              Présences Confirmées
            </span>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'rgba(43, 97, 66, 0.14)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--status-confirmed-ink)',
              }}
            >
              <CheckCircle2 size={15} strokeWidth={1.8} />
            </span>
          </div>
          <strong className="serif-title" style={{ display: 'block', fontSize: '2.3rem', lineHeight: 1.1 }}>
            {totalConfirmed}
          </strong>
          <span style={{ fontSize: '0.77rem', color: 'var(--status-confirmed-ink)' }}>
            {liveAdults} adultes • {liveChildren} enfants
          </span>
          <div
            style={{
              marginTop: '0.6rem',
              height: '5px',
              borderRadius: '999px',
              background: 'rgba(43, 97, 66, 0.16)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: `${confirmationRate}%`,
                height: '100%',
                background: '#2B6142',
                borderRadius: '999px',
              }}
            />
          </div>
        </div>

        <div className="dashboard-kpi-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-taupe)' }}>
              Invités Nominatifs
            </span>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--surface-alabaster)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--brand-gold-deep)',
              }}
            >
              <Users size={15} strokeWidth={1.7} />
            </span>
          </div>
          <strong className="serif-title" style={{ display: 'block', fontSize: '2.3rem', lineHeight: 1.1 }}>
            {guests.length}
          </strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            Liens WhatsApp personnalisés prêts
          </span>
        </div>

        <div className="dashboard-kpi-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.55rem' }}>
            <span style={{ fontSize: '0.79rem', fontWeight: 600, color: 'var(--ink-taupe)' }}>
              Absences / Déclinés
            </span>
            <span
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: 'var(--status-declined-bg)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--status-declined-ink)',
              }}
            >
              <UserX size={15} strokeWidth={1.7} />
            </span>
          </div>
          <strong className="serif-title" style={{ display: 'block', fontSize: '2.3rem', lineHeight: 1.1 }}>
            {liveDeclined}
          </strong>
          <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
            Réponses négatives reçues
          </span>
        </div>
      </div>

      {/* SIMPLE 3-TAB NAVIGATION FOR COUPLES */}
      <div
        role="tablist"
        aria-label="Sections Espace Mariés"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '0.45rem',
          padding: '0.4rem',
          borderRadius: '16px',
          background: 'var(--surface-white)',
          border: '1px solid var(--surface-champagne)',
          boxShadow: 'var(--shadow-soft)',
          marginBottom: '1.5rem',
        }}
      >
        {(
          [
            { id: 'share', label: L('Partager & QR Code', 'المشاركة ورمز QR', 'Share & QR Code'), badge: `${project.audienceGroups.length}` },
            { id: 'guests', label: L('Invités & RSVP', 'الضيوف وتأكيد الحضور', 'Guests & RSVP'), badge: `${guests.length}` },
            { id: 'wishes', label: L('Livre d’Or', 'دفتر التهاني', 'Guestbook'), badge: `${rsvps.length}` },
          ] as const
        ).map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '0.4rem',
                padding: '0.72rem 0.65rem',
                borderRadius: '12px',
                border: 'none',
                background: isActive ? 'var(--ink-charcoal)' : 'transparent',
                color: isActive ? '#FAF8F4' : 'var(--ink-charcoal)',
                fontWeight: 700,
                fontSize: '0.84rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              <span>{tab.label}</span>
              <span
                style={{
                  fontSize: '0.72rem',
                  padding: '0.1rem 0.45rem',
                  borderRadius: '999px',
                  background: isActive ? 'rgba(201, 166, 107, 0.28)' : 'var(--surface-alabaster)',
                  color: isActive ? '#F5E5C4' : 'var(--brand-gold-deep)',
                }}
              >
                {tab.badge}
              </span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: SHARE LINKS & HD QR CODE */}
      {activeTab === 'share' && (
        <>
      {/* 1. MULTI-EVENT AUDIENCE GROUP LINKS */}
      <section className="dashboard-section-card">
        <h2 className="serif-title" style={{ fontSize: '1.45rem', marginBottom: '0.35rem' }}>
          1. Liens de Diffusion WhatsApp par Groupe d’Invités
        </h2>
        <p style={{ fontSize: '0.88rem', color: 'var(--ink-taupe)', marginBottom: '1.25rem' }}>
          Chaque lien filtre automatiquement les cérémonies affichées (Henné, Outiya, Mariage) afin que chaque groupe ne voie que les événements auxquels il est invité :
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '1.1rem',
          }}
        >
          {project.audienceGroups.map((grp) => (
            <div
              key={grp.code}
              style={{
                padding: '1.15rem',
                borderRadius: '12px',
                background: 'var(--surface-ivory)',
                border: '1px solid var(--surface-champagne)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  fontSize: '0.85rem',
                }}
              >
                <strong>{grp.name}</strong>
                <span
                  style={{
                    padding: '0.2rem 0.6rem',
                    borderRadius: '999px',
                    background: 'var(--surface-champagne)',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                  }}
                >
                  {grp.allowedSubEventIds.length} cérémonie(s)
                </span>
              </div>
              <code
                style={{
                  padding: '0.5rem 0.75rem',
                  borderRadius: '6px',
                  background: 'var(--surface-white)',
                  border: '1px dashed var(--brand-gold-primary)',
                  fontSize: '0.77rem',
                  wordBreak: 'break-all',
                }}
              >
                {getGroupShareUrl(grp.code)}
              </code>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleCopy(getGroupShareUrl(grp.code), grp.code)}
                >
                  {copiedCode === grp.code ? <Check size={14} /> : <Copy size={14} />}
                  {copiedCode === grp.code ? 'Copié !' : 'Copier'}
                </button>
                <Link
                  to={`/i/${project.slug}?g=${grp.code}`}
                  target="_blank"
                  className="btn btn-primary btn-sm"
                >
                  <ExternalLink size={14} /> Tester cette vue
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. PRINTABLE COUTURE QR CODE CARD */}
      <section className="dashboard-section-card">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.5rem',
            alignItems: 'center',
          }}
        >
          <div>
            <div className="editorial-eyebrow" style={{ marginBottom: '0.35rem' }}>
              <span>{L('IMPRESSION & SALLE DE FÊTE', 'للطباعة وقاعة الحفل', 'PRINT & VENUE SIGNAGE')}</span>
            </div>
            <h2 className="serif-title" style={{ fontSize: '1.45rem', marginBottom: '0.45rem' }}>
              {L('2. Carte QR Code Haute-Définition', '2. بطاقة رمز QR عالية الدقة', '2. HD Printable QR Code Card')}
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-taupe)', lineHeight: 1.65, marginBottom: '1.15rem' }}>
              {L(
                'Téléchargez votre carte QR prête à imprimer pour vos faire-part papier, menus de table ou panneau de bienvenue. En scannant le code, vos invités ouvrent instantanément votre enveloppe 3D et le GPS de la salle.',
                'حمّل بطاقة رمز QR جاهزة للطباعة على بطاقات الطاولة أو لوحة الترحيب. بمسح الرمز، يفتح ضيوفك الظرف ثلاثي الأبعاد وموقع القاعة فوراً.',
                'Download your print-ready QR card for paper inserts, table menus, or welcome signs. Scanning opens your 3D envelope and venue GPS instantly.'
              )}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={handleDownloadQrCard}
                disabled={downloadingQr}
              >
                <Download size={14} />
                {downloadingQr
                  ? L('Génération PNG HD...', 'جارٍ الإنشاء...', 'Generating HD PNG...')
                  : L('Télécharger la Carte QR (PNG HD)', 'تحميل بطاقة QR (PNG HD)', 'Download QR Card (HD PNG)')}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => handleCopy(officialInviteUrl, 'official-qr')}
              >
                {copiedCode === 'official-qr' ? <Check size={14} /> : <Copy size={14} />}
                {copiedCode === 'official-qr'
                  ? L('Lien copié !', 'تم النسخ!', 'Copied!')
                  : L('Copier le lien officiel', 'نسخ الرابط الرسمي', 'Copy Official Link')}
              </button>
            </div>
          </div>

          {/* Live Royal Navy & Gold Couture QR Preview */}
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div
              style={{
                width: '232px',
                padding: '1.15rem 1rem',
                borderRadius: '14px',
                background: '#FFFDF9',
                border: '2px solid #0F1F3D',
                boxShadow: '0 14px 30px rgba(15, 31, 61, 0.14)',
                textAlign: 'center',
                position: 'relative',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: '6px',
                  border: '1px solid rgba(201, 166, 107, 0.72)',
                  borderRadius: '9px',
                  pointerEvents: 'none',
                }}
              />
              <div
                style={{
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  letterSpacing: '0.16em',
                  color: '#9A7B48',
                  marginBottom: '0.35rem',
                }}
              >
                EVINORA • INVITATION
              </div>
              <div
                className="serif-title"
                style={{
                  fontSize: '1.02rem',
                  color: '#0F1F3D',
                  marginBottom: '0.65rem',
                }}
              >
                {project.coupleOrHostNames.partner1}
                {project.coupleOrHostNames.partner2 ? ` & ${project.coupleOrHostNames.partner2}` : ''}
              </div>
              <div
                style={{
                  display: 'inline-flex',
                  padding: '6px',
                  background: '#FFFFFF',
                  border: '1px solid rgba(201, 166, 107, 0.65)',
                  borderRadius: '8px',
                }}
              >
                <img
                  src={qrImageUrl}
                  alt={`QR Code ${project.slug}`}
                  width={142}
                  height={142}
                  loading="lazy"
                  style={{ display: 'block', borderRadius: '4px' }}
                />
              </div>
              <div
                style={{
                  marginTop: '0.55rem',
                  fontSize: '0.68rem',
                  color: '#5A687E',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.3rem',
                }}
              >
                <QrCode size={12} color="#9A7B48" />
                Scannez pour ouvrir
              </div>
            </div>
          </div>
        </div>
      </section>
        </>
      )}

      {/* TAB 2: GUEST LIST & PERSONALIZED WHATSAPP SENDER */}
      {activeTab === 'guests' && (
      <section className="dashboard-section-card">
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '1.25rem',
          }}
        >
          <div>
            <h2 className="serif-title" style={{ fontSize: '1.45rem', marginBottom: '0.35rem' }}>
              3. Liste des Invités &amp; Envoi Nominatif WhatsApp
            </h2>
            <p style={{ fontSize: '0.88rem', color: 'var(--ink-taupe)' }}>
              Un lien nominatif affiche <em>« Pour [Nom de l’invité] »</em> directement sur le sceau de cire de l’enveloppe et plafonne le nombre d’accompagnants.
            </p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleExportCsv}>
            <Download size={14} /> Exporter Excel / CSV (Traiteur)
          </button>
        </div>

        {/* Add Guest Form */}
        <form
          onSubmit={handleAddGuest}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.65rem',
            marginBottom: '1.4rem',
            padding: '1rem',
            background: 'var(--surface-ivory)',
            borderRadius: '12px',
            border: '1px solid var(--surface-champagne)',
          }}
        >
          <input
            className="form-control"
            placeholder="Nom de l'invité ou Famille"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
          <input
            className="form-control"
            placeholder="WhatsApp (+216 / +33...)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <select
            className="form-control"
            value={audienceGroupCode}
            onChange={(e) => setAudienceGroupCode(e.target.value)}
          >
            {project.audienceGroups.map((grp) => (
              <option key={grp.code} value={grp.code}>
                {grp.name}
              </option>
            ))}
          </select>
          <select
            className="form-control"
            value={maxAllowedPlusOnes}
            onChange={(e) => setMaxAllowedPlusOnes(Number(e.target.value))}
          >
            <option value={1}>Max 1 personne</option>
            <option value={2}>Max 2 personnes (Couple)</option>
            <option value={4}>Max 4 personnes (Famille)</option>
            <option value={6}>Max 6 personnes</option>
          </select>
          <button type="submit" className="btn btn-gold">
            <UserPlus size={15} /> Ajouter
          </button>
        </form>

        {/* Mobile Smooth Guest Cards (<= 820px — Zero awkward horizontal table scroll!) */}
        <div className="dashboard-guest-cards-mobile">
          {guests.map((g) => (
            <div
              key={`mob-${g.uniqueToken}`}
              style={{
                padding: '1rem',
                borderRadius: '14px',
                background: 'var(--surface-ivory)',
                border: '1px solid var(--surface-champagne)',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.6rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                <div>
                  <strong style={{ fontSize: '0.94rem', display: 'block' }}>{g.fullName}</strong>
                  {g.phone && (
                    <span style={{ fontSize: '0.76rem', color: 'var(--ink-taupe)' }}>{g.phone}</span>
                  )}
                </div>
                <span
                  style={{
                    padding: '0.22rem 0.6rem',
                    borderRadius: '999px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    background:
                      g.rsvpStatus === 'confirmed'
                        ? 'var(--status-confirmed-bg)'
                        : g.rsvpStatus === 'declined'
                          ? 'var(--status-declined-bg)'
                          : 'var(--status-pending-bg)',
                    color:
                      g.rsvpStatus === 'confirmed'
                        ? 'var(--status-confirmed-ink)'
                        : g.rsvpStatus === 'declined'
                          ? 'var(--status-declined-ink)'
                          : 'var(--status-pending-ink)',
                  }}
                >
                  {g.rsvpStatus === 'confirmed'
                    ? 'Confirmé'
                    : g.rsvpStatus === 'declined'
                      ? 'Décliné'
                      : 'En attente'}
                </span>
              </div>
              <div style={{ fontSize: '0.76rem', color: 'var(--ink-taupe)' }}>
                Groupe : <strong>{g.audienceGroupCode}</strong> • Max {g.maxAllowedPlusOnes} pers.
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleCopy(getGuestPersonalizedUrl(g), g.uniqueToken)}
                >
                  {copiedCode === g.uniqueToken ? <Check size={13} /> : <Copy size={13} />}
                  {copiedCode === g.uniqueToken ? 'Copié !' : 'Copier lien'}
                </button>
                <a
                  href={getWhatsAppDeepLink(g)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-gold btn-sm"
                >
                  <Send size={13} /> WhatsApp
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Guests Table (Desktop > 820px) */}
        <div className="dashboard-table-desktop">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
            <thead>
              <tr style={{ background: 'var(--surface-alabaster)', textAlign: 'left' }}>
                <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  Invité / Famille
                </th>
                <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  Groupe
                </th>
                <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  Max Pers.
                </th>
                <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  Statut RSVP
                </th>
                <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  Pass QR
                </th>
                <th style={{ padding: '0.85rem 0.75rem', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                  Actions &amp; Envoi WhatsApp
                </th>
              </tr>
            </thead>
            <tbody>
              {guests.map((g) => (
                <tr
                  key={g.uniqueToken}
                  style={{ borderBottom: '1px solid var(--surface-champagne)' }}
                >
                  <td style={{ padding: '0.9rem 0.75rem' }}>
                    <strong>{g.fullName}</strong>
                    {g.phone && (
                      <div style={{ fontSize: '0.75rem', color: 'var(--ink-taupe)' }}>
                        {g.phone}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '0.9rem 0.75rem' }}>
                    <span
                      style={{
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        background: 'var(--surface-alabaster)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                      }}
                    >
                      {g.audienceGroupCode}
                    </span>
                  </td>
                  <td style={{ padding: '0.9rem 0.75rem' }}>{g.maxAllowedPlusOnes} pers.</td>
                  <td style={{ padding: '0.9rem 0.75rem' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        padding: '0.25rem 0.65rem',
                        borderRadius: '999px',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        background:
                          g.rsvpStatus === 'confirmed'
                            ? 'var(--status-confirmed-bg)'
                            : g.rsvpStatus === 'declined'
                              ? 'var(--status-declined-bg)'
                              : 'var(--status-pending-bg)',
                        color:
                          g.rsvpStatus === 'confirmed'
                            ? 'var(--status-confirmed-ink)'
                            : g.rsvpStatus === 'declined'
                              ? 'var(--status-declined-ink)'
                              : 'var(--status-pending-ink)',
                      }}
                    >
                      {g.rsvpStatus === 'confirmed'
                        ? `✓ Confirmé (${g.confirmedAdults} ad. + ${g.confirmedChildren} enf.)`
                        : g.rsvpStatus === 'opened'
                          ? '👁️ Enveloppe ouverte'
                          : g.rsvpStatus === 'declined'
                            ? '✕ Décliné'
                            : '⏳ En attente'}
                    </span>
                  </td>
                  <td style={{ padding: '0.9rem 0.75rem' }}>
                    <code
                      style={{
                        fontSize: '0.74rem',
                        padding: '0.2rem 0.45rem',
                        background: 'var(--surface-ivory)',
                        border: '1px solid var(--surface-champagne)',
                        borderRadius: '4px',
                      }}
                    >
                      {g.qrCodeToken}
                    </code>
                  </td>
                  <td style={{ padding: '0.9rem 0.75rem' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      <a
                        href={getWhatsAppDeepLink(g)}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.35rem 0.75rem',
                          borderRadius: '999px',
                          background: '#25D366',
                          color: '#fff',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                        }}
                      >
                        <Send size={12} /> WhatsApp
                      </a>
                      <Link
                        to={`/i/${project.slug}?inv=${g.uniqueToken}`}
                        target="_blank"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.35rem 0.75rem',
                          borderRadius: '999px',
                          border: '1px solid var(--brand-gold-primary)',
                          color: 'var(--ink-charcoal)',
                          fontSize: '0.75rem',
                          fontWeight: 700,
                          textDecoration: 'none',
                        }}
                      >
                        <ExternalLink size={12} /> Lien Nominatif
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      )}

      {/* TAB 3: RECENT RSVPS & LIVRE D'OR */}
      {activeTab === 'wishes' && (
      <section
        style={{
          background: 'var(--surface-white)',
          border: '1px solid var(--surface-champagne)',
          borderRadius: 'var(--radius-lg)',
          padding: '1.75rem',
          boxShadow: 'var(--shadow-soft)',
        }}
      >
        <h2 className="serif-title" style={{ fontSize: '1.45rem', marginBottom: '1rem' }}>
          {L('Dernières Confirmations & Livre d’Or (Mabrouk)', 'آخر التأكيدات ودفتر التهاني', 'Recent Confirmations & Guestbook')}
        </h2>
        {rsvps.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-taupe)', padding: '1rem 0' }}>
            {L(
              'Aucun message reçu pour le moment. Partagez votre lien WhatsApp pour recevoir les premiers vœux et confirmations RSVP de vos invités !',
              'لا توجد رسائل بعد. شارك رابط واتساب لاستقبال أولى التهاني وتأكيدات الحضور من ضيوفك!',
              'No messages received yet. Share your WhatsApp link to receive your guests’ first wishes and RSVP confirmations!'
            )}
          </p>
        ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1rem',
          }}
        >
          {rsvps.map((r, i) => (
            <div
              key={r._id || i}
              style={{
                padding: '1.1rem',
                borderRadius: '12px',
                background: 'var(--surface-ivory)',
                border: '1px solid var(--surface-champagne)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '0.5rem',
                }}
              >
                <strong>{r.guestName}</strong>
                <span
                  style={{
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    color: r.status === 'confirmed' ? '#2B6142' : '#9E3B3B',
                  }}
                >
                  {r.status === 'confirmed'
                    ? `✓ Présent (${r.adultsCount} ad.)`
                    : '✕ Absent'}
                </span>
              </div>
              {r.message && (
                <p style={{ fontStyle: 'italic', fontSize: '0.88rem' }}>
                  « {r.message} »
                </p>
              )}
            </div>
          ))}
        </div>
        )}
      </section>
      )}
    </div>
  );
};
