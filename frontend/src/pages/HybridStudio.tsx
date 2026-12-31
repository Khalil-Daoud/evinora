import React, { useState, useEffect, useDeferredValue } from 'react';
import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  Save,
  Rocket,
  Smartphone,
  Monitor,
  ExternalLink,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  Music,
  Volume2,
  VolumeX,
  Sparkles,
  Palette,
  Eye,
  Sliders,
  ChevronDown,
} from 'lucide-react';
import {
  TemplateManifest,
  InvitationProject,
  SupportedLocale,
  SubEventItem,
  PlanTier,
  EnvelopeType,
} from '../../../shared/models/invitation.models';
import { invitiniApi } from '../services/api';
import { AVAILABLE_AUDIO_TRACKS, audioSynth } from '../services/audioSynth';
import { useI18nCurrency } from '../context/I18nCurrencyContext';
import { useAuth } from '../context/AuthContext';
import { InvitationRenderer } from '../components/InvitationRenderer';
import { LuxuryPhoneMockup } from '../components/LuxuryPhoneMockup';
import { buildProjectForTemplateCategory } from '../utils/categoryDemoPresets';
import { COUTURE_PALETTES } from '../utils/couturePalettes';

export const HybridStudio: React.FC = () => {
  const { slug = 'yasmine-et-mehdi' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { t, locale, isRtl, currency, getPlanPrice } = useI18nCurrency();
  const L = (fr: string, ar: string, en: string) =>
    locale === 'ar' ? ar : locale === 'en' ? en : fr;
  const { user, openAuthModal, refreshMe } = useAuth();

  const [project, setProject] = useState<InvitationProject | null>(null);
  const [template, setTemplate] = useState<TemplateManifest | null>(null);
  const [allTemplates, setAllTemplates] = useState<TemplateManifest[]>([]);

  const [editorMode, setEditorMode] = useState<'quick' | 'visual'>('quick');
  const [syncEnvelopeWithPalette, setSyncEnvelopeWithPalette] = useState<boolean>(true);
  const [mobileTab, setMobileTab] = useState<'content' | 'style' | 'preview'>('content');
  const [openQuickStep, setOpenQuickStep] = useState<number>(1);
  const [savedFeedback, setSavedFeedback] = useState<boolean>(false);
  const [editLang, setEditLang] = useState<SupportedLocale>('fr');
  const [previewGroupCode, setPreviewGroupCode] = useState<string>('all');
  const [viewportMode, setViewportMode] = useState<'mobile' | 'desktop'>('mobile');
  const [saving, setSaving] = useState(false);
  const deferredProject = useDeferredValue(project);

  // Checkout Modal State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<PlanTier>('prestige');
  const [checkoutGateway, setCheckoutGateway] = useState<'konnect' | 'promo_code'>('konnect');
  const [promoCodeInput, setPromoCodeInput] = useState('EVINORA-VIP');
  const [customAudioName, setCustomAudioName] = useState<string>('');
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);

  useEffect(() => {
    return audioSynth.subscribe(setIsAudioPlaying);
  }, []);

  useEffect(() => {
    const requestedTpl = searchParams.get('template');
    Promise.all([
      invitiniApi.getTemplates(),
      invitiniApi.getProjectBundle(slug),
    ]).then(([tpls, bundle]) => {
      setAllTemplates(tpls);
      let proj = structuredClone(bundle.project);
      let activeTpl = bundle.template;

      if (requestedTpl) {
        const found = tpls.find((item) => item.slug === requestedTpl);
        if (found) {
          activeTpl = found;
          proj = buildProjectForTemplateCategory(proj, found);
        }
      }

      if (!proj.designOverrides.sectionOrder) {
        proj.designOverrides.sectionOrder = structuredClone(
          activeTpl.defaultSectionOrder
        );
      }

      setProject(proj);
      setTemplate(activeTpl);
    });
  }, [slug, searchParams]);

  if (!project || !template) return null;

  const updateProject = (mutator: (draft: InvitationProject) => void) => {
    setProject((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      mutator(next);
      return next;
    });
  };

  const handleSwitchTemplate = (newSlug: string) => {
    const found = allTemplates.find((item) => item.slug === newSlug);
    if (!found || !project) return;
    const prevCategory = template.category;
    setTemplate(found);
    if (found.category !== prevCategory) {
      const adapted = buildProjectForTemplateCategory(structuredClone(project), found);
      adapted.designOverrides.sectionOrder = structuredClone(found.defaultSectionOrder);
      setProject(adapted);
      setPreviewGroupCode('all');
    } else {
      updateProject((draft) => {
        draft.templateSlug = found.slug;
        draft.designOverrides.selectedPaletteId = found.colorPalettes[0]?.id;
        draft.designOverrides.envelopeType = found.envelope.type;
        draft.designOverrides.envelopeColor = found.envelope.envelopeColor;
        draft.designOverrides.waxSealColor = found.envelope.waxSealColor;
        draft.designOverrides.audioUrl = found.defaultAudioUrl;
      });
    }
  };

  const performSave = async (overrideToken?: string) => {
    setSaving(true);
    try {
      const saved =
        slug === 'yasmine-et-mehdi'
          ? await invitiniApi.createPersonalProject(project, overrideToken)
          : await invitiniApi.saveProject(slug, project, overrideToken);
      setProject(saved);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2200);
      refreshMe();
      if (saved.slug !== slug) {
        navigate(`/studio/${saved.slug}`, { replace: true });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      openAuthModal(
        'Créez votre compte gratuit en 10 secondes pour sauvegarder votre invitation et obtenir votre lien unique EVINORA.',
        (freshToken) => {
          performSave(freshToken);
        }
      );
      return;
    }
    await performSave();
  };

  const handleOpenPublish = () => {
    if (!user) {
      openAuthModal(
        'Connectez-vous ou créez un compte gratuit pour publier votre invitation et activer votre lien WhatsApp officiel.',
        async (freshToken) => {
          await performSave(freshToken);
          setCheckoutDone(false);
          setCheckoutOpen(true);
        }
      );
      return;
    }
    setCheckoutDone(false);
    setCheckoutOpen(true);
  };

  const handleConfirmCheckout = async () => {
    await handleSave();
    const res = await invitiniApi.processCheckout({
      projectSlug: project.slug,
      planTier: checkoutPlan,
      currency,
      gateway: checkoutGateway,
      promoCode: promoCodeInput,
    });
    if (res.project) setProject(res.project);
    setCheckoutDone(true);
  };

  const currentLangContent = project.contentI18n[editLang] || {
    familyBrideLine: '',
    familyGroomLine: '',
    blessingQuote: '',
    invitationIntroText: '',
    primaryTitle: `${project.coupleOrHostNames.partner1} & ${project.coupleOrHostNames.partner2 || ''}`,
  };

  const sectionLabels: Record<string, string> = {
    'blessing-header': '🕌 En-tête Calligraphie / Bismillah',
    'hero-couple': '💍 Noms des Mariés, Familles & Photo',
    countdown: '⏳ Compte à rebours en direct',
    'events-timeline': '🗓️ Programme Multi-Événements & GPS',
    'story-quote': '💌 Notre Histoire / Citation',
    'rsvp-form': '✓ Formulaire de Confirmation (RSVP)',
    'guestbook-wishes': '📖 Livre d’Or (Vœux de Mabrouk)',
  };

  const curatedPhotoPresets = [
    {
      label: 'Couple Mariage',
      url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80',
    },
    {
      label: 'Sidi Bou Saïd',
      url: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
    },
    {
      label: 'Henné & Or',
      url: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80',
    },
    {
      label: 'Éditorial Paris',
      url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
    },
    {
      label: 'Jardin & Olivier',
      url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80',
    },
  ];

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomAudioName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        const audioDataUrl = ev.target.result;
        updateProject((d) => {
          d.designOverrides.audioUrl = audioDataUrl;
          d.designOverrides.audioEnabled = true;
        });
        audioSynth.startMusic(audioDataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCoverFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Resize & compress image client-side to WebP/JPEG (max 1200px) for instant preview & storage
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 1200;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/webp', 0.85);
          updateProject((d) => {
            d.coverPhotoUrl = dataUrl;
          });
        }
      };
      if (typeof ev.target?.result === 'string') {
        img.src = ev.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const isBirthday = template.category === 'birthday';
  const isBaby = template.category === 'baby';
  const isSoloEvent = isBirthday || isBaby || template.category === 'corporate';

  const eventFieldLabels = {
    step1Title: isBirthday
      ? L('1. Célébré(e) & Sceau de Cire', '1. صاحب(ة) العيد وختم الشمع', '1. Honoree & Wax Seal')
      : isBaby
        ? L('1. Prénom du Bébé & Sceau', '1. اسم المولود وختم الشمع', '1. Baby Name & Wax Seal')
        : L('1. Prénoms & Sceau de Cire', '1. الأسماء وختم الشمع', '1. Names & Wax Seal'),
    p1Label: isBirthday
      ? L('Prénom / Célébré(e)', 'اسم صاحب(ة) العيد', 'Honoree Name')
      : isBaby
        ? L('Prénom du Bébé', 'اسم المولود', 'Baby Name')
        : L('Prénom 1', 'الاسم الأول', 'Partner 1'),
    p2Label: isBirthday
      ? L('Âge / Sous-titre (Optionnel)', 'العمر / عنوان فرعي (اختياري)', 'Age / Subtitle (Optional)')
      : isBaby
        ? L('Sous-titre (Optionnel)', 'عنوان فرعي (اختياري)', 'Subtitle (Optional)')
        : L('Prénom 2', 'الاسم الثاني', 'Partner 2'),
    monogramLabel: L('Monogramme sur le Sceau de Cire', 'الأحرف على ختم الشمع', 'Wax Seal Monogram'),
    step2Title: L('2. Textes & Langues (FR / عربي / EN)', '2. النصوص واللغات (FR / عربي / EN)', '2. Texts & Languages (FR / عربي / EN)'),
    step2Sub: isSoloEvent
      ? L('En-tête, titre & formule d’invitation', 'العنوان ونص الدعوة', 'Header, title & invitation message')
      : L('Familles, citation & formule d’invitation', 'العائلتان، الآية ونص الدعوة', 'Families, quote & invitation message'),
    family1Label: isBirthday
      ? L('Mention Haut Gauche (Optionnel)', 'عبارة أعلى اليمين (اختياري)', 'Top Left Label (Optional)')
      : isBaby
        ? L('Famille Maman (Optionnel)', 'عائلة الأم (اختياري)', 'Mother’s Family (Optional)')
        : L('Famille Mariée', 'عائلة العروس', 'Bride’s Family'),
    family2Label: isBirthday
      ? L('Mention Haut Droite (Optionnel)', 'عبارة أعلى اليسار (اختياري)', 'Top Right Label (Optional)')
      : isBaby
        ? L('Famille Papa (Optionnel)', 'عائلة الأب (اختياري)', 'Father’s Family (Optional)')
        : L('Famille Marié', 'عائلة العريس', 'Groom’s Family'),
    primaryTitleLabel: isBirthday
      ? L('Titre de l’Anniversaire / Gala', 'عنوان الحفل أو عيد الميلاد', 'Celebration Title')
      : isBaby
        ? L('Titre de la Naissance', 'عنوان حفل المولود', 'Baby Celebration Title')
        : L('Titre Principal des Mariés', 'العنوان الرئيسي للعروسين', 'Couple Main Title'),
    blessingLabel: isSoloEvent
      ? L('Citation / Mot d’accueil (Optionnel)', 'عبارة ترحيبية (اختياري)', 'Welcome Quote (Optional)')
      : L('Verset / Citation de Bénédiction', 'آية أو عبارة مباركة', 'Blessing Quote'),
    introLabel: L('Formule d’invitation', 'نص الدعوة', 'Invitation Message'),
  };

  return (
    <div className="studio-shell">
      {/* STUDIO TOP BAR */}
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          padding: '0.65rem 1.25rem',
          background: 'var(--surface-white)',
          borderBottom: '1px solid var(--surface-champagne)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', fontSize: '0.88rem' }}>
          <Link to="/" style={{ textDecoration: 'none', color: 'var(--ink-taupe)', fontWeight: 600 }}>
            ← Collection
          </Link>
          <span>|</span>
          <strong>
            {project.coupleOrHostNames.partner1} &amp; {project.coupleOrHostNames.partner2}
          </strong>
          <span
            style={{
              padding: '0.2rem 0.65rem',
              borderRadius: '999px',
              fontSize: '0.73rem',
              fontWeight: 700,
              background:
                project.status === 'published'
                  ? 'var(--status-confirmed-bg)'
                  : 'var(--status-pending-bg)',
              color:
                project.status === 'published'
                  ? 'var(--status-confirmed-ink)'
                  : 'var(--status-pending-ink)',
            }}
          >
            {project.status === 'published' ? '✓ Publié' : 'Brouillon Gratuit'}
          </span>
        </div>

        {/* Mode 1 (Quick) vs Mode 2 (Visual Studio) Tabs — shown on compact laptops < 1180px */}
        <div
          className="studio-mode-toggle-compact"
          style={{
            display: 'flex',
            background: 'var(--surface-alabaster)',
            padding: '0.24rem',
            borderRadius: '999px',
            border: '1px solid var(--surface-champagne)',
          }}
        >
          <button
            type="button"
            onClick={() => setEditorMode('quick')}
            style={{
              border: 'none',
              background: editorMode === 'quick' ? 'var(--ink-charcoal)' : 'transparent',
              color: editorMode === 'quick' ? 'var(--surface-ivory)' : 'var(--ink-taupe)',
              padding: '0.42rem 1.05rem',
              borderRadius: '999px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Sparkles size={13} />
            {L('1. Contenu & Infos', '1. المحتوى والتفاصيل', '1. Content & Info')}
          </button>
          <button
            type="button"
            onClick={() => setEditorMode('visual')}
            style={{
              border: 'none',
              background: editorMode === 'visual' ? 'var(--ink-charcoal)' : 'transparent',
              color: editorMode === 'visual' ? 'var(--surface-ivory)' : 'var(--ink-taupe)',
              padding: '0.42rem 1.05rem',
              borderRadius: '999px',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            <Palette size={13} />
            {L('2. Style & Enveloppe 3D', '2. التصميم والظرف ثلاثي الأبعاد', '2. Style & 3D Envelope')}
          </button>
        </div>

        <div style={{ display: 'flex', gap: '0.55rem' }}>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={handleSave}
            style={
              savedFeedback
                ? {
                    borderColor: '#1F5C42',
                    background: 'var(--status-confirmed-bg)',
                    color: 'var(--status-confirmed-ink)',
                  }
                : undefined
            }
          >
            {savedFeedback ? <Check size={14} /> : <Save size={14} />}
            {saving
              ? L('Enregistrement...', 'جارٍ الحفظ...', 'Saving...')
              : savedFeedback
                ? L('Enregistré', 'تم الحفظ', 'Saved')
                : L('Sauvegarder', 'حفظ', 'Save')}
          </button>
          <button
            type="button"
            className="btn btn-gold btn-sm"
            onClick={handleOpenPublish}
          >
            <Rocket size={14} />
            {L('Publier & Partager', 'نشر ومشاركة', 'Publish & Share')}
          </button>
        </div>
      </header>

      {/* MOBILE STUDIO SWITCHER (< 960px) — 3 Clean Tabs */}
      <div className="studio-mobile-tabs" dir={isRtl ? 'rtl' : 'ltr'}>
        <button
          type="button"
          onClick={() => setMobileTab('content')}
          className={mobileTab === 'content' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
          style={{ flex: 1, paddingInline: '0.5rem' }}
        >
          <Sliders size={13} />
          {L('Contenu', 'المحتوى', 'Content')}
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('style')}
          className={mobileTab === 'style' ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'}
          style={{ flex: 1, paddingInline: '0.5rem' }}
        >
          <Palette size={13} />
          {L('Style 3D', 'تصميم 3D', '3D Style')}
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={mobileTab === 'preview' ? 'btn btn-gold btn-sm' : 'btn btn-outline btn-sm'}
          style={{ flex: 1, paddingInline: '0.5rem' }}
        >
          <Eye size={13} />
          {L('Aperçu', 'معاينة', 'Preview')}
        </button>
      </div>

      {/* 3-COLUMN ATELIER WORKSPACE (Desktop: Content Left | Phone Center | Style 3D Right) */}
      <div className="studio-workspace">
        {/* LEFT PANEL: CONTENT & INFO */}
        <aside
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`studio-left-panel ${editorMode !== 'quick' ? 'studio-panel-hidden-compact' : ''} ${mobileTab !== 'content' ? 'studio-panel-hidden-mobile' : ''}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', paddingBottom: '0.2rem' }}>
            <Sparkles size={14} color="#9A7B48" />
            <span style={{ fontSize: '0.76rem', fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase', color: 'var(--ink-charcoal)' }}>
              {L('Contenu & Informations', 'المحتوى والمعلومات', 'Content & Details')}
            </span>
          </div>

          {/* Template Switcher */}
          <div
            style={{
              background: 'var(--surface-white)',
              border: '1px solid var(--surface-champagne)',
              borderRadius: 'var(--radius-md)',
              padding: '0.95rem',
            }}
          >
            <label className="form-label">
              {L('Modèle choisi (changeable à tout moment)', 'النموذج المختار (قابل للتغيير في أي وقت)', 'Selected Template (switch anytime)')}
            </label>
            <select
              className="form-control"
              value={template.slug}
              onChange={(e) => handleSwitchTemplate(e.target.value)}
            >
              {allTemplates.map((tpl) => (
                <option key={tpl.slug} value={tpl.slug}>
                  {t(tpl.nameI18n)} ({tpl.tier.toUpperCase()})
                </option>
              ))}
            </select>
          </div>

          {/* 1. Couple & Monogram */}
          <div className="studio-card">
                <button
                  type="button"
                  onClick={() => setOpenQuickStep(openQuickStep === 1 ? 0 : 1)}
                  style={{
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    marginBottom: openQuickStep === 1 ? '0.8rem' : 0,
                  }}
                >
                  <div style={{ textAlign: 'start' }}>
                    <h3 style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--ink-charcoal)' }}>
                      {eventFieldLabels.step1Title}
                    </h3>
                    <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      {project.coupleOrHostNames.partner1}
                      {project.coupleOrHostNames.partner2
                        ? `${isSoloEvent ? ' — ' : ' & '}${project.coupleOrHostNames.partner2}`
                        : ''}{' '}
                      • {project.coupleOrHostNames.monogramInitials}
                    </span>
                  </div>
                  <ChevronDown
                    size={16}
                    color="#9A7B48"
                    style={{
                      transform: openQuickStep === 1 ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.22s ease',
                    }}
                  />
                </button>
                {openQuickStep === 1 && (
                  <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div>
                    <label className="form-label">{eventFieldLabels.p1Label}</label>
                    <input
                      className="form-control"
                      value={project.coupleOrHostNames.partner1}
                      onChange={(e) =>
                        updateProject((d) => {
                          d.coupleOrHostNames.partner1 = e.target.value;
                          const p1 = e.target.value.trim();
                          const p2 = (d.coupleOrHostNames.partner2 || '').trim();
                          if (isSoloEvent) {
                            d.coupleOrHostNames.monogramInitials = p2
                              ? `${p1.charAt(0).toUpperCase()} · ${p2.slice(0, 2).toUpperCase()}`
                              : p1.charAt(0).toUpperCase();
                            if (d.contentI18n.fr) {
                              d.contentI18n.fr.primaryTitle = p2 ? `${p1} — ${p2}` : p1;
                            }
                          } else {
                            d.coupleOrHostNames.monogramInitials = p2
                              ? `${p1.charAt(0).toUpperCase()} & ${p2.charAt(0).toUpperCase()}`
                              : p1.charAt(0).toUpperCase();
                            if (d.contentI18n.fr) {
                              d.contentI18n.fr.primaryTitle = p2 ? `${p1} & ${p2}` : p1;
                            }
                          }
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">{eventFieldLabels.p2Label}</label>
                    <input
                      className="form-control"
                      value={project.coupleOrHostNames.partner2 || ''}
                      onChange={(e) =>
                        updateProject((d) => {
                          d.coupleOrHostNames.partner2 = e.target.value;
                          const p1 = (d.coupleOrHostNames.partner1 || '').trim();
                          const p2 = e.target.value.trim();
                          if (isSoloEvent) {
                            d.coupleOrHostNames.monogramInitials = p2
                              ? `${p1.charAt(0).toUpperCase()} · ${p2.slice(0, 2).toUpperCase()}`
                              : p1.charAt(0).toUpperCase();
                            if (d.contentI18n.fr) {
                              d.contentI18n.fr.primaryTitle = p2 ? `${p1} — ${p2}` : p1;
                            }
                          } else {
                            d.coupleOrHostNames.monogramInitials = p2
                              ? `${p1.charAt(0).toUpperCase()} & ${p2.charAt(0).toUpperCase()}`
                              : p1.charAt(0).toUpperCase();
                            if (d.contentI18n.fr) {
                              d.contentI18n.fr.primaryTitle = p2 ? `${p1} & ${p2}` : p1;
                            }
                          }
                        })
                      }
                    />
                  </div>
                </div>
                <div style={{ marginTop: '0.65rem' }}>
                  <label className="form-label">{eventFieldLabels.monogramLabel}</label>
                  <input
                    className="form-control"
                    value={project.coupleOrHostNames.monogramInitials}
                    onChange={(e) =>
                      updateProject((d) => {
                        d.coupleOrHostNames.monogramInitials = e.target.value;
                      })
                    }
                  />
                </div>
                  </>
                )}
              </div>

              {/* 2. Multilingual Content (FR / AR / EN) */}
              <div className="studio-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: openQuickStep === 2 ? '0.75rem' : 0,
                    cursor: 'pointer',
                  }}
                  onClick={() => setOpenQuickStep(openQuickStep === 2 ? 0 : 2)}
                >
                  <div>
                    <h3 style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--ink-charcoal)' }}>
                      {eventFieldLabels.step2Title}
                    </h3>
                    <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      {eventFieldLabels.step2Sub}
                    </span>
                  </div>
                  <ChevronDown
                    size={16}
                    color="#9A7B48"
                    style={{
                      transform: openQuickStep === 2 ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.22s ease',
                    }}
                  />
                </div>
                {openQuickStep === 2 && (
                  <>
                  <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.7rem' }}>
                    {(['fr', 'ar', 'en'] as SupportedLocale[]).map((l) => (
                      <button
                        key={l}
                        type="button"
                        onClick={() => setEditLang(l)}
                        style={{
                          padding: '0.22rem 0.55rem',
                          borderRadius: '6px',
                          border: '1px solid var(--surface-champagne)',
                          background:
                            editLang === l ? 'var(--brand-gold-primary)' : 'var(--surface-ivory)',
                          color: editLang === l ? '#1C1A17' : 'var(--ink-charcoal)',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        {l === 'ar' ? 'عربي' : l.toUpperCase()}
                      </button>
                    ))}
                  </div>

                <div dir={editLang === 'ar' ? 'rtl' : 'ltr'}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                    <div>
                      <label className="form-label">{eventFieldLabels.family1Label}</label>
                      <input
                        className="form-control"
                        value={currentLangContent.familyBrideLine || ''}
                        onChange={(e) =>
                          updateProject((d) => {
                            if (!d.contentI18n[editLang]) {
                              d.contentI18n[editLang] = { ...currentLangContent };
                            }
                            d.contentI18n[editLang]!.familyBrideLine = e.target.value;
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="form-label">{eventFieldLabels.family2Label}</label>
                      <input
                        className="form-control"
                        value={currentLangContent.familyGroomLine || ''}
                        onChange={(e) =>
                          updateProject((d) => {
                            if (!d.contentI18n[editLang]) {
                              d.contentI18n[editLang] = { ...currentLangContent };
                            }
                            d.contentI18n[editLang]!.familyGroomLine = e.target.value;
                          })
                        }
                      />
                    </div>
                  </div>

                  <div style={{ marginTop: '0.65rem' }}>
                    <label className="form-label">{eventFieldLabels.primaryTitleLabel}</label>
                    <input
                      className="form-control"
                      value={currentLangContent.primaryTitle}
                      onChange={(e) =>
                        updateProject((d) => {
                          if (!d.contentI18n[editLang]) {
                            d.contentI18n[editLang] = { ...currentLangContent };
                          }
                          d.contentI18n[editLang]!.primaryTitle = e.target.value;
                        })
                      }
                    />
                  </div>

                  <div style={{ marginTop: '0.65rem' }}>
                    <label className="form-label">{eventFieldLabels.blessingLabel}</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={currentLangContent.blessingQuote || ''}
                      onChange={(e) =>
                        updateProject((d) => {
                          if (!d.contentI18n[editLang]) {
                            d.contentI18n[editLang] = { ...currentLangContent };
                          }
                          d.contentI18n[editLang]!.blessingQuote = e.target.value;
                        })
                      }
                    />
                  </div>

                  <div style={{ marginTop: '0.65rem' }}>
                    <label className="form-label">{eventFieldLabels.introLabel}</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={currentLangContent.invitationIntroText}
                      onChange={(e) =>
                        updateProject((d) => {
                          if (!d.contentI18n[editLang]) {
                            d.contentI18n[editLang] = { ...currentLangContent };
                          }
                          d.contentI18n[editLang]!.invitationIntroText = e.target.value;
                        })
                      }
                    />
                  </div>
                </div>
                  </>
                )}
              </div>

              {/* 3. Multi-Event Schedule Manager */}
              <div className="studio-card">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: openQuickStep === 3 ? '0.75rem' : 0,
                    cursor: 'pointer',
                  }}
                  onClick={() => setOpenQuickStep(openQuickStep === 3 ? 0 : 3)}
                >
                  <div>
                    <h3 style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--ink-charcoal)' }}>
                      3. Date, Lieu &amp; Programme ({project.subEvents.length})
                    </h3>
                    <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      Horaires, salles, Google Maps &amp; Waze
                    </span>
                  </div>
                  <ChevronDown
                    size={16}
                    color="#9A7B48"
                    style={{
                      transform: openQuickStep === 3 ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.22s ease',
                    }}
                  />
                </div>
                {openQuickStep === 3 && (
                  <>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '0.6rem' }}>
                  <button
                    type="button"
                    onClick={() =>
                      updateProject((d) => {
                        const newId = 'evt-' + Date.now();
                        const newEv: SubEventItem = {
                          id: newId,
                          code: 'ceremonie',
                          titleI18n: {
                            fr: 'Nouvelle Cérémonie',
                            ar: 'حفل جديد',
                            en: 'New Ceremony',
                          },
                          dateIso: '2027-08-15',
                          startTime: '19:30',
                          venueName: 'Salle de réception',
                          city: 'Tunis',
                          address: 'Adresse',
                          googleMapsUrl: 'https://maps.google.com',
                        };
                        d.subEvents.push(newEv);
                        d.audienceGroups.forEach((g) => g.allowedSubEventIds.push(newId));
                      })
                    }
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--brand-gold-deep)',
                      fontWeight: 700,
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.25rem',
                    }}
                  >
                    <Plus size={14} /> Ajouter
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  {project.subEvents.map((ev, idx) => (
                    <div
                      key={ev.id}
                      style={{
                        padding: '0.85rem',
                        borderRadius: '10px',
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
                          fontSize: '0.84rem',
                        }}
                      >
                        <strong>
                          0{idx + 1}. {ev.titleI18n.fr}
                        </strong>
                        {project.subEvents.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              updateProject((d) => {
                                d.subEvents.splice(idx, 1);
                              })
                            }
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#9E3B3B',
                              cursor: 'pointer',
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                        <div>
                          <label className="form-label">Titre (FR)</label>
                          <input
                            className="form-control"
                            value={ev.titleI18n.fr}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].titleI18n.fr = e.target.value;
                              })
                            }
                          />
                        </div>
                        <div dir="rtl">
                          <label className="form-label">العنوان (عربي)</label>
                          <input
                            className="form-control"
                            value={ev.titleI18n.ar || ''}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].titleI18n.ar = e.target.value;
                              })
                            }
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.55rem',
                          marginTop: '0.5rem',
                        }}
                      >
                        <div>
                          <label className="form-label">Date</label>
                          <input
                            type="date"
                            className="form-control"
                            value={ev.dateIso}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].dateIso = e.target.value;
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="form-label">Heure</label>
                          <input
                            type="time"
                            className="form-control"
                            value={ev.startTime}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].startTime = e.target.value;
                              })
                            }
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.55rem',
                          marginTop: '0.5rem',
                        }}
                      >
                        <div>
                          <label className="form-label">Lieu / Salle</label>
                          <input
                            className="form-control"
                            value={ev.venueName}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].venueName = e.target.value;
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="form-label">Ville</label>
                          <input
                            className="form-control"
                            value={ev.city}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].city = e.target.value;
                              })
                            }
                          />
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 1fr',
                          gap: '0.55rem',
                          marginTop: '0.5rem',
                        }}
                      >
                        <div>
                          <label className="form-label">Lien Google Maps</label>
                          <input
                            className="form-control"
                            placeholder="https://maps.google.com/..."
                            value={ev.googleMapsUrl || ''}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].googleMapsUrl = e.target.value;
                              })
                            }
                          />
                        </div>
                        <div>
                          <label className="form-label">Lien Waze (Optionnel)</label>
                          <input
                            className="form-control"
                            placeholder="Auto-généré si vide"
                            value={ev.wazeUrl || ''}
                            onChange={(e) =>
                              updateProject((d) => {
                                d.subEvents[idx].wazeUrl = e.target.value;
                              })
                            }
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                  </>
                )}
              </div>

              {/* 4. Music & Cover Photo */}
              <div className="studio-card">
                <button
                  type="button"
                  onClick={() => setOpenQuickStep(openQuickStep === 4 ? 0 : 4)}
                  style={{
                    width: '100%',
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    marginBottom: openQuickStep === 4 ? '0.8rem' : 0,
                  }}
                >
                  <div style={{ textAlign: 'start' }}>
                    <h3 style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--ink-charcoal)' }}>
                      4. Photo &amp; Musique d’Ouverture
                    </h3>
                    <span style={{ fontSize: '0.73rem', color: 'var(--ink-muted)' }}>
                      Importez votre photo &amp; choisissez la mélodie
                    </span>
                  </div>
                  <ChevronDown
                    size={16}
                    color="#9A7B48"
                    style={{
                      transform: openQuickStep === 4 ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.22s ease',
                    }}
                  />
                </button>
                {openQuickStep === 4 && (
                  <>
                {/* Music Selector + Play/Mute + Custom MP3 Upload */}
                <div
                  style={{
                    padding: '0.75rem',
                    borderRadius: '12px',
                    background: 'var(--surface-ivory)',
                    border: '1px solid var(--surface-champagne)',
                    marginBottom: '0.9rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '0.45rem',
                    }}
                  >
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Mélodie à l’ouverture du courrier
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        audioSynth.toggleMusic(
                          project.designOverrides.audioUrl || 'sacred-garden-piano'
                        )
                      }
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '999px',
                        border: '1px solid var(--brand-gold-primary)',
                        background: isAudioPlaying ? 'var(--brand-gold-primary)' : '#fff',
                        color: '#1C1A17',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {isAudioPlaying ? <Volume2 size={13} /> : <VolumeX size={13} />}
                      {isAudioPlaying ? 'Pause' : 'Écouter'}
                    </button>
                  </div>

                  <select
                    className="form-control"
                    value={
                      AVAILABLE_AUDIO_TRACKS.some(
                        (t) => t.id === project.designOverrides.audioUrl
                      )
                        ? project.designOverrides.audioUrl
                        : 'custom'
                    }
                    onChange={(e) => {
                      const trackId = e.target.value;
                      if (trackId === 'custom') return;
                      setCustomAudioName('');
                      updateProject((d) => {
                        d.designOverrides.audioUrl = trackId;
                        d.designOverrides.audioEnabled = true;
                      });
                      audioSynth.startMusic(trackId);
                    }}
                  >
                    {AVAILABLE_AUDIO_TRACKS.map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {tr.labelFr} ({tr.labelAr})
                      </option>
                    ))}
                    {!AVAILABLE_AUDIO_TRACKS.some(
                      (t) => t.id === project.designOverrides.audioUrl
                    ) && (
                      <option value="custom">
                        🎵 Audio personnalisé {customAudioName ? `(${customAudioName})` : ''}
                      </option>
                    )}
                  </select>

                  <div style={{ marginTop: '0.6rem', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <label
                      className="btn btn-outline btn-sm"
                      style={{ cursor: 'pointer', width: '100%', justifyContent: 'center' }}
                    >
                      <Music size={14} />
                      Importer ma propre chanson (MP3 / WAV / M4A)
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={handleAudioFileUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                    <input
                      className="form-control"
                      placeholder="Ou coller un lien audio direct (.mp3)"
                      style={{ fontSize: '0.76rem', padding: '0.42rem 0.65rem' }}
                      value={
                        project.designOverrides.audioUrl?.startsWith('http')
                          ? project.designOverrides.audioUrl
                          : ''
                      }
                      onChange={(e) => {
                        const url = e.target.value;
                        updateProject((d) => {
                          d.designOverrides.audioUrl = url;
                          d.designOverrides.audioEnabled = true;
                        });
                      }}
                    />
                  </div>
                </div>

                <div style={{ marginTop: '0.9rem' }}>
                  <label className="form-label">Photo ou Illustration Principale</label>

                  {/* File Picker Button + Current Thumbnail Preview */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem',
                      borderRadius: '12px',
                      background: 'var(--surface-ivory)',
                      border: '1px dashed var(--brand-gold-primary)',
                      marginBottom: '0.75rem',
                    }}
                  >
                    {project.coverPhotoUrl ? (
                      <img
                        src={project.coverPhotoUrl}
                        alt="Aperçu"
                        style={{
                          width: '60px',
                          height: '68px',
                          objectFit: 'cover',
                          borderRadius: '30px 30px 6px 6px',
                          border: '2px solid var(--brand-gold-primary)',
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: '60px',
                          height: '68px',
                          borderRadius: '30px 30px 6px 6px',
                          background: 'var(--surface-alabaster)',
                          border: '1px solid var(--surface-champagne)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--ink-taupe)',
                          flexShrink: 0,
                        }}
                      >
                        <ImageIcon size={22} />
                      </div>
                    )}

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                      <label
                        className="btn btn-gold btn-sm"
                        style={{ cursor: 'pointer', width: '100%', justifyContent: 'center' }}
                      >
                        <Upload size={14} />
                        Choisir une image (PC / Mobile)
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverFileUpload}
                          style={{ display: 'none' }}
                        />
                      </label>

                      {project.coverPhotoUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            updateProject((d) => {
                              d.coverPhotoUrl = '';
                            })
                          }
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#9E3B3B',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            textAlign: 'center',
                          }}
                        >
                          ✕ Masquer la photo (Style 100% Calligraphique)
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Quick Curated Visual Presets */}
                  <label className="form-label" style={{ fontSize: '0.74rem' }}>
                    Ou sélectionner un visuel Haute-Couture prêt à l’emploi :
                  </label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(5, 1fr)',
                      gap: '0.45rem',
                      marginBottom: '0.65rem',
                    }}
                  >
                    {curatedPhotoPresets.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() =>
                          updateProject((d) => {
                            d.coverPhotoUrl = preset.url;
                          })
                        }
                        title={preset.label}
                        style={{
                          padding: '0.2rem',
                          borderRadius: '8px',
                          border:
                            project.coverPhotoUrl === preset.url
                              ? '2px solid var(--brand-gold-primary)'
                              : '1px solid var(--surface-champagne)',
                          background: 'var(--surface-white)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.2rem',
                        }}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          style={{
                            width: '100%',
                            height: '44px',
                            objectFit: 'cover',
                            borderRadius: '5px',
                          }}
                        />
                        <span
                          style={{
                            fontSize: '0.62rem',
                            fontWeight: 600,
                            color: 'var(--ink-charcoal)',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            maxWidth: '100%',
                          }}
                        >
                          {preset.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Optional Direct URL Input */}
                  <input
                    className="form-control"
                    placeholder="Ou coller un lien d'image (https://...)"
                    style={{ fontSize: '0.78rem', padding: '0.45rem 0.7rem' }}
                    value={project.coverPhotoUrl || ''}
                    onChange={(e) =>
                      updateProject((d) => {
                        d.coverPhotoUrl = e.target.value;
                      })
                    }
                  />
                </div>
                  </>
                )}
              </div>

              {/* 5. Optional Wedding Gift / RIB / Honeymoon Fund */}
              <div
                style={{
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.1rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: project.giftRegistry?.enabled ? '0.8rem' : 0,
                  }}
                >
                  <h3 style={{ fontSize: '0.94rem', fontWeight: 700 }}>
                    5. Cadeau de Mariage / RIB (Optionnel)
                  </h3>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: 'var(--brand-gold-deep)',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(project.giftRegistry?.enabled)}
                      onChange={(e) =>
                        updateProject((d) => {
                          if (!d.giftRegistry) {
                            d.giftRegistry = {
                              enabled: e.target.checked,
                              titleI18n: {
                                fr: 'Liste de Mariage & Voyage de Noces',
                                ar: 'هدية الزفاف وشهر العسل',
                              },
                              messageI18n: {
                                fr: 'Votre présence est notre plus beau cadeau. Pour contribuer à notre voyage de noces :',
                                ar: 'حضوركم معنا هو أجمل هدية. لمن يرغب في المساهمة في رحلة شهر العسل:',
                              },
                              accountHolder: `${d.coupleOrHostNames.partner1} & ${d.coupleOrHostNames.partner2 || ''}`.trim(),
                              bankName: 'BIAT Tunisie / IBAN',
                              ribOrIban: 'TN59 0800 1000 1234 5678 9012',
                              externalListUrl: '',
                            };
                          } else {
                            d.giftRegistry.enabled = e.target.checked;
                          }
                        })
                      }
                    />
                    Afficher
                  </label>
                </div>

                {project.giftRegistry?.enabled && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    <div>
                      <label className="form-label">Titulaire du compte</label>
                      <input
                        className="form-control"
                        value={project.giftRegistry.accountHolder || ''}
                        onChange={(e) =>
                          updateProject((d) => {
                            if (d.giftRegistry) d.giftRegistry.accountHolder = e.target.value;
                          })
                        }
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.55rem' }}>
                      <div>
                        <label className="form-label">Banque</label>
                        <input
                          className="form-control"
                          value={project.giftRegistry.bankName || ''}
                          onChange={(e) =>
                            updateProject((d) => {
                              if (d.giftRegistry) d.giftRegistry.bankName = e.target.value;
                            })
                          }
                        />
                      </div>
                      <div>
                        <label className="form-label">RIB / IBAN</label>
                        <input
                          className="form-control"
                          value={project.giftRegistry.ribOrIban || ''}
                          onChange={(e) =>
                            updateProject((d) => {
                              if (d.giftRegistry) d.giftRegistry.ribOrIban = e.target.value;
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <label className="form-label">Lien Cagnotte / Liste externe (Optionnel)</label>
                      <input
                        className="form-control"
                        placeholder="https://..."
                        value={project.giftRegistry.externalListUrl || ''}
                        onChange={(e) =>
                          updateProject((d) => {
                            if (d.giftRegistry) d.giftRegistry.externalListUrl = e.target.value;
                          })
                        }
                      />
                    </div>
                  </div>
                )}
              </div>
        </aside>

        {/* RIGHT PANEL: STYLE, 3D ENVELOPE & COUTURE PALETTES */}
        <aside
          dir={isRtl ? 'rtl' : 'ltr'}
          className={`studio-right-panel ${editorMode !== 'visual' ? 'studio-panel-hidden-compact' : ''} ${mobileTab !== 'style' ? 'studio-panel-hidden-mobile' : ''}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', paddingBottom: '0.2rem' }}>
            <Palette size={14} color="#9A7B48" />
            <span style={{ fontSize: '0.76rem', fontWeight: 800, letterSpacing: '0.09em', textTransform: 'uppercase', color: 'var(--ink-charcoal)' }}>
              {L('Style, Couleurs & Enveloppe 3D', 'التصميم والألوان والظرف 3D', 'Style, Colors & 3D Envelope')}
            </span>
          </div>

              {/* 1. Universal 3D Envelope Selector FIRST so user has full control immediately */}
              <div
                style={{
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
                  <h3 style={{ fontSize: '0.94rem', fontWeight: 700, margin: 0 }}>
                    {L('1. Modèle d’Enveloppe 3D', '1. تصميم الظرف ثلاثي الأبعاد', '1. 3D Envelope Style')}
                  </h3>
                </div>
                <p style={{ fontSize: '0.74rem', color: 'var(--ink-taupe)', marginBottom: '0.75rem' }}>
                  {L(
                    'Associez n’importe quelle ouverture 3D avec la palette de couleurs de votre choix.',
                    'امزج أي فتح ثلاثي الأبعاد مع لوحة الألوان التي تفضلها بحرية.',
                    'Mix & match any 3D opening with any couture color palette.'
                  )}
                </p>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.5rem',
                  }}
                >
                  {(
                    [
                      {
                        type: 'classic-wax-flap',
                        title: L('Enveloppe Coton', 'ظرف قطني كلاسيكي', 'Cotton Envelope'),
                        sub: L('Rabat 180° & doublure or', 'فتح 180° وبطانة ذهبية', '180° flap & gold liner'),
                      },
                      {
                        type: 'velvet-pocket-ribbon',
                        title: L('Écrin Velours', 'جيب مخملي ملكي', 'Velvet Pocket'),
                        sub: L('Ceinture dorée & carte', 'شريط ذهبي وبطاقة', 'Gold belt & rising card'),
                      },
                      {
                        type: 'minimal-arch-card',
                        title: L('Arche Calque Vellum', 'قوس شفاف فاخر', 'Frosted Vellum Arch'),
                        sub: L('Voile givré & fil d’or', 'غلاف شفاف وخيط ذهبي', 'Frosted wrap & gold thread'),
                      },
                      {
                        type: 'floral-gatefold',
                        title: L('Portefeuille Royal', 'بوابة ملكية مطوية', 'Royal Gatefold'),
                        sub: L('2 battants & ruban satin', 'مصراعان وشريط ساتان', '2 wings & silk bow'),
                      },
                      {
                        type: 'tunisian-studded-door',
                        title: L('Porte Sidi Bou Saïd', 'باب سيدي بوسعيد', 'Sidi Bou Saïd Door'),
                        sub: L('Double porte cloutée 3D', 'باب تقليدي مزدوج 3D', '3D heritage double door'),
                      },
                    ] as { type: EnvelopeType; title: string; sub: string }[]
                  ).map((opt) => {
                    const activeEnvType =
                      project.designOverrides.envelopeType || template.envelope.type;
                    const isSelected = activeEnvType === opt.type;
                    return (
                      <button
                        key={opt.type}
                        type="button"
                        onClick={() =>
                          updateProject((d) => {
                            d.designOverrides.envelopeType = opt.type;
                          })
                        }
                        style={{
                          textAlign: 'start',
                          padding: '0.62rem 0.72rem',
                          borderRadius: '10px',
                          border: isSelected
                            ? '2px solid var(--brand-gold-primary)'
                            : '1px solid var(--surface-champagne)',
                          background: isSelected ? 'var(--surface-alabaster)' : 'var(--surface-white)',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ fontSize: '0.79rem', fontWeight: 700, color: 'var(--ink-charcoal)' }}>
                          {opt.title}
                        </div>
                        <div style={{ fontSize: '0.67rem', color: 'var(--ink-taupe)', marginTop: '2px' }}>
                          {opt.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Enriched Universal Couture Color Palettes (10 Presets + Native Template Palettes) */}
              <div
                style={{
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.1rem',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.4rem',
                    marginBottom: '0.65rem',
                  }}
                >
                  <h3 style={{ fontSize: '0.94rem', fontWeight: 700, margin: 0 }}>
                    {L('2. Palettes de Couleurs', '2. لوحات الألوان الفاخرة', '2. Couture Color Palettes')} ({COUTURE_PALETTES.length})
                  </h3>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.72rem',
                      color: 'var(--ink-taupe)',
                      cursor: 'pointer',
                      fontWeight: 600,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={syncEnvelopeWithPalette}
                      onChange={(e) => setSyncEnvelopeWithPalette(e.target.checked)}
                    />
                    {L('Assortir l’enveloppe 3D', 'تنسيق لون الظرف 3D', 'Match 3D envelope')}
                  </label>
                </div>

                {/* Native Template Palettes (quick reset to original template look) */}
                {template.colorPalettes.length > 0 && (
                  <div style={{ marginBottom: '0.75rem' }}>
                    <div
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: 'var(--ink-muted)',
                        marginBottom: '0.35rem',
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                      }}
                    >
                      Origine du modèle
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                      {template.colorPalettes.map((pal) => {
                        const isActive = project.designOverrides.selectedPaletteId === pal.id;
                        return (
                          <button
                            key={pal.id}
                            type="button"
                            onClick={() =>
                              updateProject((d) => {
                                d.designOverrides.selectedPaletteId = pal.id;
                                d.designOverrides.customThemeTokens = { ...pal.tokens };
                                if (syncEnvelopeWithPalette) {
                                  d.designOverrides.envelopeColor = template.envelope.envelopeColor;
                                  d.designOverrides.waxSealColor = template.envelope.waxSealColor;
                                }
                              })
                            }
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.45rem',
                              padding: '0.42rem 0.72rem',
                              borderRadius: '999px',
                              border: isActive
                                ? '2px solid var(--brand-gold-primary)'
                                : '1px solid var(--surface-champagne)',
                              background: isActive ? 'var(--surface-alabaster)' : 'var(--surface-ivory)',
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: '0.75rem',
                            }}
                          >
                            <span
                              style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                background: pal.tokens['--tpl-bg-primary'],
                                border: `2.5px solid ${pal.tokens['--tpl-accent-gold']}`,
                              }}
                            />
                            <span>{t(pal.nameI18n)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 10 Universal Haute-Couture Palettes */}
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: 'var(--ink-muted)',
                    marginBottom: '0.4rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                  }}
                >
                  Collection Universelle EVINORA
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.48rem',
                  }}
                >
                  {COUTURE_PALETTES.map((pal) => {
                    const isActive = project.designOverrides.selectedPaletteId === pal.id;
                    return (
                      <button
                        key={pal.id}
                        type="button"
                        onClick={() =>
                          updateProject((d) => {
                            d.designOverrides.selectedPaletteId = pal.id;
                            d.designOverrides.customThemeTokens = { ...pal.tokens };
                            if (syncEnvelopeWithPalette) {
                              d.designOverrides.envelopeColor = pal.envelopeColor;
                              d.designOverrides.waxSealColor = pal.waxSealColor;
                            }
                          })
                        }
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.52rem',
                          padding: '0.52rem 0.65rem',
                          borderRadius: '10px',
                          border: isActive
                            ? '2px solid var(--brand-gold-primary)'
                            : '1px solid var(--surface-champagne)',
                          background: isActive ? 'var(--surface-alabaster)' : 'var(--surface-white)',
                          cursor: 'pointer',
                          textAlign: 'start',
                        }}
                      >
                        <span
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            background: pal.swatchPrimary,
                            border: `2.5px solid ${pal.swatchAccent}`,
                            boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
                          }}
                        />
                        <span
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            color: 'var(--ink-charcoal)',
                            lineHeight: 1.2,
                          }}
                        >
                          {t(pal.nameI18n)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Envelope, Wax Seal & Free Custom Color Mix */}
              <div
                style={{
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.1rem',
                }}
              >
                <h3 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '0.65rem' }}>
                  {L('3. Teintes Sur-Mesure (Noms, Enveloppe & Fond)', '3. ألوان مخصّصة (الأسماء والظرف والخلفية)', '3. Custom Colors (Names, Envelope & Card)')}
                </h3>

                {/* Quick Swatches for Names & Headings Color */}
                <label className="form-label">
                  {L('Couleur des Noms & Titres (Accès rapide)', 'لون الأسماء والعناوين (اختيار سريع)', 'Names & Headings Color (Quick)')}
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.42rem', marginBottom: '0.85rem' }}>
                  {[
                    { name: 'Bleu Nuit', hex: '#14284B' },
                    { name: 'Noir Encre', hex: '#1A1816' },
                    { name: 'Or Royal', hex: '#B89355' },
                    { name: 'Ivoire Pur', hex: '#FAF8F4' },
                    { name: 'Bordeaux', hex: '#5A1822' },
                    { name: 'Émeraude', hex: '#1B3A2B' },
                  ].map((sw) => {
                    const curInk =
                      project.designOverrides.customThemeTokens?.['--tpl-ink-primary'] ||
                      template.themeTokens['--tpl-ink-primary'];
                    const active = curInk.toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={`ink-${sw.hex}`}
                        type="button"
                        onClick={() =>
                          updateProject((d) => {
                            d.designOverrides.customThemeTokens = {
                              ...(d.designOverrides.customThemeTokens || {}),
                              '--tpl-ink-primary': sw.hex,
                            };
                          })
                        }
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.28rem 0.6rem',
                          borderRadius: '999px',
                          border: active
                            ? '1.5px solid var(--brand-gold-deep)'
                            : '1px solid var(--surface-champagne)',
                          background: active ? 'var(--surface-alabaster)' : '#fff',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <span
                          style={{
                            width: '13px',
                            height: '13px',
                            borderRadius: '50%',
                            background: sw.hex,
                            border: '1px solid rgba(0,0,0,0.2)',
                          }}
                        />
                        {sw.name}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Luxury Envelope Color Swatches */}
                <label className="form-label">Teintes Papier / Velours / Porte 3D</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.42rem', marginBottom: '0.85rem' }}>
                  {[
                    { name: 'Ivoire Coton', hex: '#F5EFE4' },
                    { name: 'Bleu Royal', hex: '#14284B' },
                    { name: 'Émeraude', hex: '#1B3A2B' },
                    { name: 'Rose Poudré', hex: '#E8CFD4' },
                    { name: 'Grenat', hex: '#5A1822' },
                    { name: 'Terracotta', hex: '#9E4F37' },
                    { name: 'Sauge', hex: '#3A4D39' },
                    { name: 'Lavande', hex: '#5C4D7D' },
                    { name: 'Obsidienne', hex: '#1E1B18' },
                  ].map((sw) => {
                    const curColor =
                      project.designOverrides.envelopeColor || template.envelope.envelopeColor;
                    const active = curColor.toLowerCase() === sw.hex.toLowerCase();
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        title={sw.name}
                        onClick={() =>
                          updateProject((d) => {
                            d.designOverrides.envelopeColor = sw.hex;
                          })
                        }
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.28rem 0.6rem',
                          borderRadius: '999px',
                          border: active
                            ? '1.5px solid var(--brand-gold-deep)'
                            : '1px solid var(--surface-champagne)',
                          background: active ? 'var(--surface-alabaster)' : '#fff',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <span
                          style={{
                            width: '13px',
                            height: '13px',
                            borderRadius: '50%',
                            background: sw.hex,
                            border: '1px solid rgba(0,0,0,0.18)',
                          }}
                        />
                        {sw.name}
                      </button>
                    );
                  })}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem' }}>
                  <div>
                    <label className="form-label">Couleur des Noms &amp; Titres</label>
                    <input
                      type="color"
                      style={{ width: '100%', height: '38px', borderRadius: '8px', cursor: 'pointer' }}
                      value={
                        project.designOverrides.customThemeTokens?.['--tpl-ink-primary'] ||
                        template.themeTokens['--tpl-ink-primary']
                      }
                      onChange={(e) =>
                        updateProject((d) => {
                          d.designOverrides.customThemeTokens = {
                            ...(d.designOverrides.customThemeTokens || {}),
                            '--tpl-ink-primary': e.target.value,
                          };
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Couleur du Texte</label>
                    <input
                      type="color"
                      style={{ width: '100%', height: '38px', borderRadius: '8px', cursor: 'pointer' }}
                      value={
                        project.designOverrides.customThemeTokens?.['--tpl-ink-secondary'] ||
                        template.themeTokens['--tpl-ink-secondary']
                      }
                      onChange={(e) =>
                        updateProject((d) => {
                          d.designOverrides.customThemeTokens = {
                            ...(d.designOverrides.customThemeTokens || {}),
                            '--tpl-ink-secondary': e.target.value,
                          };
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Enveloppe / Porte 3D</label>
                    <input
                      type="color"
                      style={{ width: '100%', height: '38px', borderRadius: '8px', cursor: 'pointer' }}
                      value={project.designOverrides.envelopeColor || template.envelope.envelopeColor}
                      onChange={(e) =>
                        updateProject((d) => {
                          d.designOverrides.envelopeColor = e.target.value;
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Sceau de Cire / Or</label>
                    <input
                      type="color"
                      style={{ width: '100%', height: '38px', borderRadius: '8px', cursor: 'pointer' }}
                      value={project.designOverrides.waxSealColor || template.envelope.waxSealColor}
                      onChange={(e) =>
                        updateProject((d) => {
                          d.designOverrides.waxSealColor = e.target.value;
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Fond de la Carte</label>
                    <input
                      type="color"
                      style={{ width: '100%', height: '38px', borderRadius: '8px', cursor: 'pointer' }}
                      value={
                        project.designOverrides.customThemeTokens?.['--tpl-bg-card'] ||
                        template.themeTokens['--tpl-bg-card']
                      }
                      onChange={(e) =>
                        updateProject((d) => {
                          d.designOverrides.customThemeTokens = {
                            ...(d.designOverrides.customThemeTokens || {}),
                            '--tpl-bg-card': e.target.value,
                          };
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="form-label">Couleur Accent / Or</label>
                    <input
                      type="color"
                      style={{ width: '100%', height: '38px', borderRadius: '8px', cursor: 'pointer' }}
                      value={
                        project.designOverrides.customThemeTokens?.['--tpl-accent-gold'] ||
                        template.themeTokens['--tpl-accent-gold']
                      }
                      onChange={(e) =>
                        updateProject((d) => {
                          d.designOverrides.customThemeTokens = {
                            ...(d.designOverrides.customThemeTokens || {}),
                            '--tpl-accent-gold': e.target.value,
                          };
                        })
                      }
                    />
                  </div>
                </div>

                <div style={{ marginTop: '0.75rem' }}>
                  <label className="form-label">Style d’En-tête &amp; Calligraphie</label>
                  <select
                    className="form-control"
                    value={project.blessingHeaderStyle}
                    onChange={(e) =>
                      updateProject((d) => {
                        d.blessingHeaderStyle = e.target.value as any;
                      })
                    }
                  >
                    <option value="bismillah-gold">Calligraphie Bismillah Impériale (﷽)</option>
                    <option value="traditional-tn">Formule Traditionnelle Tunisienne</option>
                    <option value="romantic-quote">Citation Romantique</option>
                    <option value="none">Masquer l’en-tête</option>
                  </select>
                </div>
              </div>

              {/* 4. Typography Scale */}
              <div
                style={{
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.1rem',
                }}
              >
                <h3 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  4. Échelle Typographique ({project.designOverrides.headingScalePercent || 100}%)
                </h3>
                <input
                  type="range"
                  min={85}
                  max={125}
                  step={5}
                  style={{ width: '100%' }}
                  value={project.designOverrides.headingScalePercent || 100}
                  onChange={(e) =>
                    updateProject((d) => {
                      d.designOverrides.headingScalePercent = Number(e.target.value);
                    })
                  }
                />
              </div>

              {/* 4. Section Order & Visibility */}
              <div
                style={{
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-md)',
                  padding: '1.1rem',
                }}
              >
                <h3 style={{ fontSize: '0.94rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                  4. Structure &amp; Ordre des Sections
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                  {(project.designOverrides.sectionOrder || template.defaultSectionOrder).map(
                    (sec, idx, arr) => (
                      <div
                        key={sec.type}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '0.5rem 0.75rem',
                          borderRadius: '8px',
                          background: 'var(--surface-ivory)',
                          border: '1px solid var(--surface-champagne)',
                          fontSize: '0.83rem',
                        }}
                      >
                        <label
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            cursor: 'pointer',
                            fontWeight: 600,
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={sec.enabled}
                            onChange={(e) =>
                              updateProject((d) => {
                                if (d.designOverrides.sectionOrder) {
                                  d.designOverrides.sectionOrder[idx].enabled = e.target.checked;
                                }
                              })
                            }
                          />
                          <span>{sectionLabels[sec.type] || sec.type}</span>
                        </label>
                        <div style={{ display: 'flex', gap: '0.25rem' }}>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() =>
                              updateProject((d) => {
                                const list = d.designOverrides.sectionOrder;
                                if (!list || idx === 0) return;
                                const tmp = list[idx];
                                list[idx] = list[idx - 1];
                                list[idx - 1] = tmp;
                              })
                            }
                            style={{
                              padding: '0.2rem 0.35rem',
                              borderRadius: '4px',
                              border: '1px solid var(--surface-champagne)',
                              background: '#fff',
                              cursor: 'pointer',
                            }}
                          >
                            <ArrowUp size={12} />
                          </button>
                          <button
                            type="button"
                            disabled={idx === arr.length - 1}
                            onClick={() =>
                              updateProject((d) => {
                                const list = d.designOverrides.sectionOrder;
                                if (!list || idx === list.length - 1) return;
                                const tmp = list[idx];
                                list[idx] = list[idx + 1];
                                list[idx + 1] = tmp;
                              })
                            }
                            style={{
                              padding: '0.2rem 0.35rem',
                              borderRadius: '4px',
                              border: '1px solid var(--surface-champagne)',
                              background: '#fff',
                              cursor: 'pointer',
                            }}
                          >
                            <ArrowDown size={12} />
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
        </aside>

        {/* CENTER PANEL: LIVE INTERACTIVE PREVIEW CANVAS */}
        <main
          className={`studio-preview-panel paper-grain-bg ${mobileTab !== 'preview' ? 'studio-panel-hidden-mobile' : ''}`}
          style={{
            background:
              'radial-gradient(circle at 50% 35%, #FFFFFF 0%, #E6EEF7 100%)',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '0.6rem 1.25rem',
              background: 'rgba(255,255,255,0.88)',
              borderBottom: '1px solid var(--surface-champagne)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
              fontSize: '0.82rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
              <span>Simuler le lien pour :</span>
              <select
                value={previewGroupCode}
                onChange={(e) => setPreviewGroupCode(e.target.value)}
                style={{
                  padding: '0.32rem 0.65rem',
                  borderRadius: '8px',
                  border: '1px solid var(--brand-gold-primary)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                {project.audienceGroups.map((grp) => (
                  <option key={grp.code} value={grp.code}>
                    {grp.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.35rem 0.78rem',
                  borderRadius: '999px',
                  border: '1px solid var(--surface-champagne)',
                  background: viewportMode === 'mobile' ? 'var(--ink-charcoal)' : '#fff',
                  color: viewportMode === 'mobile' ? 'var(--surface-ivory)' : 'var(--ink-charcoal)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Smartphone size={13} /> Mobile (WhatsApp)
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('desktop')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.35rem 0.78rem',
                  borderRadius: '999px',
                  border: '1px solid var(--surface-champagne)',
                  background: viewportMode === 'desktop' ? 'var(--ink-charcoal)' : '#fff',
                  color: viewportMode === 'desktop' ? 'var(--surface-ivory)' : 'var(--ink-charcoal)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                <Monitor size={13} /> Plein Écran
              </button>
              <Link
                to={`/i/${project.slug}`}
                target="_blank"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  padding: '0.35rem 0.78rem',
                  borderRadius: '999px',
                  border: '1px solid var(--brand-gold-primary)',
                  background: '#fff',
                  color: 'var(--ink-charcoal)',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                }}
              >
                <ExternalLink size={13} /> Lien Public
              </Link>
            </div>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              display: 'flex',
              justifyContent: 'center',
              padding: '1.5rem 1rem',
            }}
          >
            {viewportMode === 'mobile' ? (
              <LuxuryPhoneMockup height="685px" maxWidth="405px">
                <InvitationRenderer
                  project={deferredProject || project}
                  template={template}
                  activeGroupCode={previewGroupCode}
                  startOpened={true}
                />
              </LuxuryPhoneMockup>
            ) : (
              <div
                style={{
                  width: '100%',
                  maxWidth: '820px',
                  minHeight: '680px',
                  borderRadius: '18px',
                  border: '4px solid #14284B',
                  background: 'var(--surface-ivory)',
                  boxShadow: '0 25px 60px rgba(0,0,0,0.22)',
                  overflowY: 'auto',
                }}
              >
                <InvitationRenderer
                  project={deferredProject || project}
                  template={template}
                  activeGroupCode={previewGroupCode}
                  startOpened={true}
                />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* CHECKOUT & PUBLICATION MODAL (KONNECT TND/INTL + PARTNER PROMO CODE) */}
      {checkoutOpen && (
        <div
          onClick={() => setCheckoutOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 130,
            background: 'rgba(28, 26, 23, 0.75)',
            backdropFilter: 'blur(5px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '520px',
              background: 'var(--surface-white)',
              borderRadius: '22px',
              border: '1px solid var(--surface-champagne)',
              padding: '1.8rem',
              boxShadow: '0 30px 70px rgba(0,0,0,0.45)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.25rem',
              }}
            >
              <h2 className="serif-title">Activer &amp; Publier Votre Invitation</h2>
              <button
                type="button"
                onClick={() => setCheckoutOpen(false)}
                style={{ background: 'none', border: 'none', cursor: 'pointer' }}
              >
                <X size={18} />
              </button>
            </div>

            {checkoutDone ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <div
                  style={{
                    width: '54px',
                    height: '54px',
                    borderRadius: '50%',
                    background: '#2B6142',
                    color: '#fff',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.9rem',
                  }}
                >
                  <Check size={26} />
                </div>
                <h3 className="serif-title" style={{ marginBottom: '0.4rem' }}>
                  Félicitations ! Votre invitation est publiée.
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-taupe)' }}>
                  Votre lien officiel est actif et prêt à être partagé sur WhatsApp :
                </p>
                <div
                  style={{
                    margin: '1rem 0 1.4rem',
                    padding: '0.75rem',
                    background: 'var(--surface-alabaster)',
                    borderRadius: '8px',
                    border: '1px solid var(--brand-gold-primary)',
                  }}
                >
                  <code>
                    {(typeof window !== 'undefined' ? window.location.origin : 'https://evinora.tn')}/i/{project.slug}
                  </code>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <Link to={`/i/${project.slug}`} className="btn btn-gold">
                    👁️ Voir mon invitation publiée
                  </Link>
                  <Link to="/app/dashboard" className="btn btn-primary">
                    📊 Gérer mes invités &amp; liens WhatsApp
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <div>
                  <label className="form-label">Lien personnalisé de votre invitation</label>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      background: 'var(--surface-alabaster)',
                      borderRadius: '8px',
                      paddingInlineStart: '0.75rem',
                      border: '1px solid var(--surface-champagne)',
                      fontSize: '0.85rem',
                      color: 'var(--ink-taupe)',
                    }}
                  >
                    <span>evinora.com/i/</span>
                    <input
                      className="form-control"
                      style={{ border: 'none', background: 'transparent' }}
                      value={project.slug}
                      onChange={(e) =>
                        updateProject((d) => {
                          d.slug = e.target.value;
                        })
                      }
                    />
                  </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <label className="form-label">Forfait Sélectionné (Paiement Unique)</label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, 1fr)',
                      gap: '0.6rem',
                    }}
                  >
                    {(['essentiel', 'prestige', 'royal'] as PlanTier[]).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setCheckoutPlan(tier)}
                        style={{
                          padding: '0.75rem 0.5rem',
                          borderRadius: '10px',
                          border:
                            checkoutPlan === tier
                              ? '2px solid var(--brand-gold-primary)'
                              : '1px solid var(--surface-champagne)',
                          background:
                            checkoutPlan === tier
                              ? 'rgba(182, 154, 114, 0.15)'
                              : 'var(--surface-ivory)',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.2rem',
                          cursor: 'pointer',
                        }}
                      >
                        <strong>{tier.toUpperCase()}</strong>
                        <span style={{ fontSize: '0.82rem' }}>
                          {getPlanPrice(tier).formatted}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <label className="form-label">Mode de Règlement</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.55rem',
                        fontSize: '0.84rem',
                        padding: '0.65rem',
                        borderRadius: '8px',
                        border: '1px solid var(--surface-champagne)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        checked={checkoutGateway === 'konnect'}
                        onChange={() => setCheckoutGateway('konnect')}
                      />
                      <span>
                        💳 Konnect Network (Carte Bancaire TN, E-Dinar &amp; Visa/Mastercard International)
                      </span>
                    </label>
                    <label
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.55rem',
                        fontSize: '0.84rem',
                        padding: '0.65rem',
                        borderRadius: '8px',
                        border: '1px solid var(--surface-champagne)',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="radio"
                        checked={checkoutGateway === 'promo_code'}
                        onChange={() => setCheckoutGateway('promo_code')}
                      />
                      <span>
                        🎟️ Code Partenaire Photographe / Activation D17 (Ex: <code>EVINORA-VIP</code>)
                      </span>
                    </label>
                  </div>
                </div>

                {checkoutGateway === 'promo_code' && (
                  <div style={{ marginTop: '0.85rem' }}>
                    <label className="form-label">Code partenaire ou activation</label>
                    <input
                      className="form-control"
                      value={promoCodeInput}
                      onChange={(e) => setPromoCodeInput(e.target.value)}
                      placeholder="Ex: EVINORA-VIP ou MABROUK20"
                    />
                  </div>
                )}

                <button
                  type="button"
                  className="btn btn-gold"
                  style={{ width: '100%', marginTop: '1.25rem' }}
                  onClick={handleConfirmCheckout}
                >
                  🔒 Valider &amp; Activer le Lien ({getPlanPrice(checkoutPlan).formatted})
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
