import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Eye,
  Check,
  X,
  Globe,
  Layers,
  MessageCircle,
  Music,
  MailOpen,
  DoorOpen,
  BookOpen,
  ChevronDown,
  Star,
  ArrowRight,
  Clock,
  ShieldCheck,
  MapPin,
  Users,
} from 'lucide-react';
import {
  TemplateManifest,
  InvitationProject,
} from '../../../shared/models/invitation.models';
import { invitiniApi } from '../services/api';
import { useI18nCurrency } from '../context/I18nCurrencyContext';
import { InvitationRenderer } from '../components/InvitationRenderer';
import { LuxuryPhoneMockup } from '../components/LuxuryPhoneMockup';
import { buildProjectForTemplateCategory } from '../utils/categoryDemoPresets';

const LUXURY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const LandingMarketplace: React.FC = () => {
  const navigate = useNavigate();
  const { locale, isRtl, t, getPlanPrice, ui } = useI18nCurrency();

  // Instant 0ms First Paint from seeded store, then silently syncs with backend API
  const instantData = useMemo(() => invitiniApi.getInstantLandingData(), []);
  const [templates, setTemplates] = useState<TemplateManifest[]>(instantData.templates);
  const [demoTemplate, setDemoTemplate] = useState<TemplateManifest | null>(
    instantData.demoTemplate
  );
  const [demoProject, setDemoProject] = useState<InvitationProject | null>(() =>
    buildProjectForTemplateCategory(instantData.demoProject, instantData.demoTemplate)
  );
  const [demoGroupCode, setDemoGroupCode] = useState<string>('all');

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTier, setSelectedTier] = useState<string>('all');
  const [modalTemplate, setModalTemplate] = useState<TemplateManifest | null>(null);
  const [selectedPalettes, setSelectedPalettes] = useState<Record<string, string>>({});
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    Promise.all([
      invitiniApi.getTemplates(),
      invitiniApi.getProjectBundle('yasmine-et-mehdi'),
    ]).then(([tpls, bundle]) => {
      setTemplates(tpls);
      const heroTpl =
        tpls.find((tpl) => tpl.slug === 'emeraude-velours-royal') || bundle.template;
      setDemoTemplate(heroTpl);
      setDemoProject(buildProjectForTemplateCategory(bundle.project, heroTpl));
    });
  }, []);

  const categories = [
    { code: 'all', labelFr: 'Tous les Modèles', labelAr: 'كل التصاميم', labelEn: 'All Designs' },
    { code: 'wedding', labelFr: 'Mariage', labelAr: 'زفاف', labelEn: 'Wedding' },
    { code: 'henna_outiya', labelFr: 'Henné & Outiya', labelAr: 'الحنة والوطية', labelEn: 'Henna & Outiya' },
    { code: 'engagement', labelFr: 'Fiançailles', labelAr: 'خطوبة', labelEn: 'Engagement' },
    { code: 'birthday', labelFr: 'Anniversaire & Gala', labelAr: 'عيد ميلاد وسهرات', labelEn: 'Gala & Birthday' },
    { code: 'baby', labelFr: 'Naissance & Baby', labelAr: 'ولادة وسبوع', labelEn: 'Baby Shower' },
  ];

  const filteredTemplates = useMemo(() => {
    return templates.filter((tpl) => {
      if (selectedCategory !== 'all' && tpl.category !== selectedCategory) return false;
      if (selectedTier !== 'all' && tpl.tier !== selectedTier) return false;
      return true;
    });
  }, [templates, selectedCategory, selectedTier]);

  const previewProjectForModal = useMemo(() => {
    if (!demoProject || !modalTemplate) return null;
    const chosenPalId =
      selectedPalettes[modalTemplate.slug] || modalTemplate.colorPalettes?.[0]?.id;
    return buildProjectForTemplateCategory(demoProject, modalTemplate, chosenPalId);
  }, [demoProject, modalTemplate, selectedPalettes]);

  const openStudio = (templateSlug: string) => {
    setModalTemplate(null);
    navigate(`/studio/yasmine-et-mehdi?template=${templateSlug}`);
  };

  const getOpeningMeta = (type: TemplateManifest['envelope']['type']) => {
    if (type === 'tunisian-studded-door') {
      return {
        icon: <DoorOpen size={14} strokeWidth={1.6} />,
        label:
          locale === 'ar'
            ? 'باب سيدي بوسعيد العتيق'
            : locale === 'en'
              ? 'Sidi Bou Saïd Studded Door'
              : 'Porte Tunisienne Cloutée',
      };
    }
    if (type === 'floral-gatefold') {
      return {
        icon: <BookOpen size={14} strokeWidth={1.6} />,
        label:
          locale === 'ar'
            ? 'طيّة ملكية مزدوجة'
            : locale === 'en'
              ? 'Royal Floral Gatefold'
              : 'Ouverture Portefeuille Royal',
      };
    }
    if (type === 'velvet-pocket-ribbon') {
      return {
        icon: <Sparkles size={14} strokeWidth={1.6} />,
        label:
          locale === 'ar'
            ? 'غلاف مخملي وشريط حريري 3D'
            : locale === 'en'
              ? '3D Velvet Sleeve & Silk Bow'
              : 'Écrin Velours & Ruban 3D',
      };
    }
    if (type === 'minimal-arch-card') {
      return {
        icon: <Layers size={14} strokeWidth={1.6} />,
        label:
          locale === 'ar'
            ? 'قوس شفاف وخيط ذهبي 3D'
            : locale === 'en'
              ? '3D Frosted Vellum Arch'
              : 'Arche Calque Vellum 3D',
      };
    }
    return {
      icon: <MailOpen size={14} strokeWidth={1.6} />,
      label:
        locale === 'ar'
          ? 'ظرف مختوم بالشمع'
          : locale === 'en'
            ? 'Wax-Sealed Cotton Envelope'
            : 'Enveloppe Scellée à la Cire',
    };
  };

  const faqItems = [
    {
      q:
        locale === 'ar'
          ? 'هل يحتاج ضيوفي إلى تحميل تطبيق لفتح الدعوة؟'
          : locale === 'en'
            ? 'Do my guests need to install an app to open the invitation?'
            : 'Mes invités (et mes grands-parents) doivent-ils télécharger une application ?',
      a:
        locale === 'ar'
          ? 'أبداً. تُفتح الدعوة فوراً داخل متصفح الهاتف بنقرة واحدة من واتساب أو ماسنجر، مع تجربة سلسة وسريعة جداً على جميع الهواتف.'
          : locale === 'en'
            ? 'Not at all. Your invitation opens instantly in any mobile browser directly from WhatsApp or Messenger, with zero friction.'
            : 'Absolument pas. Votre invitation s’ouvre instantanément depuis WhatsApp, SMS ou Messenger dans le navigateur du téléphone, sans aucun compte ni téléchargement.',
    },
    {
      q:
        locale === 'ar'
          ? 'كيف يمكنني دعوة أشخاص للحنة والوطية وآخرين للسهرة فقط؟'
          : locale === 'en'
            ? 'How do I invite close family to Henna & Outiya and colleagues to the reception only?'
            : 'Comment inviter la famille au Henné + Outiya et mes collègues uniquement à la soirée ?',
      a:
        locale === 'ar'
          ? 'بفضل نظام مجموعات الضيوف الذكي في EVINORA، تنشئ مشروعاً واحداً فقط ثم تولّد رابطاً مخصصاً لكل مجموعة، فيرى كل ضيف السهرات المعنية به فقط.'
          : locale === 'en'
            ? 'With EVINORA Smart Audience Groups, you create one project and generate tailored WhatsApp links per group—each guest only sees their designated ceremonies.'
            : 'Grâce aux Groupes d’invités EVINORA, vous créez un seul projet et générez des liens distincts (ex. Famille Proche, Amis Sousse, Collègues). Chaque invité ne voit que les cérémonies qui le concernent.',
    },
    {
      q:
        locale === 'ar'
          ? 'هل يمكنني تعديل التوقيت أو القاعة بعد إرسال الرابط؟'
          : locale === 'en'
            ? 'Can I edit the venue, timing, or music after sharing the link?'
            : 'Puis-je modifier un horaire, une adresse ou une photo après avoir envoyé le lien ?',
      a:
        locale === 'ar'
          ? 'نعم، في أي وقت ومجاناً. يتم تحديث الدعوة فوراً لدى جميع الضيوف عبر نفس الرابط دون الحاجة لإعادة الإرسال.'
          : locale === 'en'
            ? 'Yes, anytime at no extra cost. Changes go live immediately on the exact same link without resending.'
            : 'Oui, à tout moment et gratuitement depuis votre Studio. La mise à jour est instantanée sur le même lien, sans jamais devoir renvoyer votre faire-part.',
    },
    {
      q:
        locale === 'ar'
          ? 'ما هي طرق الدفع المتاحة من تونس والخارج؟'
          : locale === 'en'
            ? 'What payment methods are accepted in Tunisia and abroad?'
            : 'Quels moyens de paiement acceptez-vous en Tunisie et à l’étranger ?',
      a:
        locale === 'ar'
          ? 'نوفر الدفع لمرة واحدة بدون اشتراك عبر Konnect (بطاقات بنكية تونسية، D17 و Flouci) وكذلك البطاقات الدولية Visa و Mastercard باليورو والدولار.'
          : locale === 'en'
            ? 'One-time payment with no subscription via Konnect (Tunisian cards, D17, Flouci) as well as international Visa & Mastercard in EUR, USD, or CAD.'
            : 'Paiement unique sans abonnement via Konnect (cartes bancaires tunisiennes, D17, Flouci) ainsi que les cartes internationales Visa & Mastercard (EUR, USD, CAD).',
    },
  ];

  const comparisonRows = [
    {
      criteria: locale === 'ar' ? 'التكلفة الإجمالية (250 ضيفاً)' : locale === 'en' ? 'Total Budget (250 guests)' : 'Budget moyen (250 invités)',
      paper: locale === 'ar' ? '1 200 – 2 500 د.ت' : '1 200 – 2 500 TND',
      evinora: getPlanPrice('prestige').formatted,
    },
    {
      criteria: locale === 'ar' ? 'مدة التجهيز والتوزيع' : locale === 'en' ? 'Creation & Delivery Time' : 'Délai de création & distribution',
      paper: locale === 'ar' ? '3 إلى 5 أسابيع' : locale === 'en' ? '3 to 5 weeks' : '3 à 5 semaines',
      evinora: locale === 'ar' ? '3 دقائق عبر واتساب' : locale === 'en' ? '3 minutes via WhatsApp' : '3 minutes sur WhatsApp',
    },
    {
      criteria: locale === 'ar' ? 'تعديل التوقيت أو المكان لاحقاً' : locale === 'en' ? 'Last-Minute Updates' : 'Modification de dernière minute',
      paper: locale === 'ar' ? 'مستحيل (إعادة طباعة)' : locale === 'en' ? 'Impossible (reprint)' : 'Impossible (réimpression)',
      evinora: locale === 'ar' ? 'فوري ومجاني' : locale === 'en' ? 'Instant & free' : 'Instantanée et gratuite',
    },
    {
      criteria: locale === 'ar' ? 'إدارة الحنة، الوطية والزفاف' : locale === 'en' ? 'Multi-Ceremony Filtering' : 'Filtrage Henné / Outiya / Soirée',
      paper: locale === 'ar' ? 'بطاقات منفصلة مكلفة' : locale === 'en' ? 'Separate printed inserts' : 'Cartons séparés coûteux',
      evinora: locale === 'ar' ? 'روابط ذكية مدمجة' : locale === 'en' ? 'Smart audience links' : 'Liens intelligents inclus',
    },
    {
      criteria: locale === 'ar' ? 'تأكيد الحضور وخريطة GPS' : locale === 'en' ? 'RSVP Tracking & GPS Maps' : 'Suivi RSVP & Itinéraire GPS',
      paper: locale === 'ar' ? 'يدوي عبر الهاتف' : locale === 'en' ? 'Manual phone calls' : 'Appels manuels & papier',
      evinora: locale === 'ar' ? 'تلقائي + تصدير Excel' : locale === 'en' ? 'Real-time + Excel export' : 'Automatique + Export Excel',
    },
  ];

  const testimonials = [
    {
      quote:
        locale === 'ar'
          ? 'ضيوفنا في تونس وباريس أُعجبوا جداً بفتح الظرف والموسيقى. رابط الحنة الخاص بالعائلة ورابط السهرة للأصدقاء وفّرا علينا الكثير من التنظيم.'
          : 'Nos invités à Tunis comme à Paris ont été bluffés par l’ouverture du sceau de cire et la musique. Pouvoir envoyer un lien différent pour le Henné et la Soirée a tout simplifié.',
      couple: 'Yasmine & Mehdi',
      meta: locale === 'ar' ? 'قرطاج، تونس • باقة Prestige' : 'Carthage, Tunis • Édition Prestige',
    },
    {
      quote:
        locale === 'ar'
          ? 'باب سيدي بوسعيد العتيق مع التبديل الفوري بين العربية والفرنسية أعطى طابعاً راقياً للغاية لحفل خطوبتنا. كل التأكيدات وصلتنا في لوحة واحدة.'
          : 'La porte cloutée de Sidi Bou Saïd avec la bascule instantanée Français / Arabe a fait l’unanimité dans nos deux familles. Le tableau RSVP nous a évité des heures d’appels.',
      couple: 'Inès & Skander',
      meta: locale === 'ar' ? 'سوسة وباريس • باقة Royal' : 'Sousse & Paris • Édition Royal',
    },
    {
      quote:
        locale === 'ar'
          ? 'أنشأنا دعوتنا في 5 دقائق من مونتريال ودفعنا ببطاقتنا الكندية بكل سهولة. الضيوف فتحوا الموقع مباشرة عبر Google Maps دون أي إشكال.'
          : 'Créée en 5 minutes depuis Montréal pour notre mariage à Hammamet. Le paiement international, le compte à rebours et l’itinéraire GPS intégré sont impeccables.',
      couple: 'Sarra & Karim',
      meta: locale === 'ar' ? 'مونتريال والحمامات • باقة Prestige' : 'Montréal & Hammamet • Édition Prestige',
    },
  ];

  return (
    <div>
      {/* =====================================================================
          1. EDITORIAL HERO SECTION + LIVE INTERACTIVE TITANIUM PHONE SIMULATOR
         ===================================================================== */}
      <section
        className="paper-grain-bg"
        style={{
          padding: 'clamp(1.25rem, 3vh, 3.2rem) 0 clamp(1.75rem, 3.8vh, 4rem)',
          minHeight: 'calc(100dvh - 66px)',
          display: 'flex',
          alignItems: 'center',
          background:
            'radial-gradient(circle at 78% 18%, rgba(214, 225, 238, 0.72) 0%, rgba(247, 249, 252, 1) 64%)',
          borderBottom: '1px solid var(--surface-champagne)',
          overflow: 'hidden',
        }}
      >
        {/* Subtle Architectural Arch Watermark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 400 520"
          style={{
            position: 'absolute',
            top: '-30px',
            insetInlineEnd: '-60px',
            width: '440px',
            height: 'auto',
            opacity: 0.065,
            pointerEvents: 'none',
          }}
        >
          <path
            d="M40 520 V200 C40 90 120 20 200 20 C280 20 360 90 360 200 V520"
            fill="none"
            stroke="#967851"
            strokeWidth="1.5"
          />
          <path
            d="M68 520 V208 C68 112 135 50 200 50 C265 50 332 112 332 208 V520"
            fill="none"
            stroke="#967851"
            strokeWidth="0.9"
            strokeDasharray="4 6"
          />
        </svg>

        {/* Hand-Painted Watercolor Olive Branch Peeking From Bottom-Left */}
        <motion.img
          src="/assets/botanicals/olive-branch.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="botanical-edge"
          animate={{ rotate: [0, 1.5, 0] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            bottom: '-32px',
            left: '-38px',
            width: '260px',
            transformOrigin: 'bottom left',
          }}
        />

        {/* Hand-Painted Watercolor Tunisian Jasmine Peeking From Top-Right */}
        <motion.img
          src="/assets/botanicals/jasmine-branch.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="botanical-edge"
          animate={{ rotate: [0, -1.6, 0] }}
          transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            top: '-18px',
            right: '-28px',
            width: '250px',
            transformOrigin: 'top right',
          }}
        />

        <div
          className="container"
          style={{
            position: 'relative',
            zIndex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            gap: '3.2rem',
            alignItems: 'center',
          }}
        >
          {/* Left Editorial Copy */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: LUXURY_EASE }}
          >
            <div className="editorial-eyebrow" style={{ marginBottom: '1rem' }}>
              <Sparkles size={13} strokeWidth={1.6} />
              <span>{ui('hero_badge')}</span>
            </div>

            <h1
              className="serif-title"
              style={{
                fontSize: 'clamp(2.45rem, 4.4vw, 3.85rem)',
                margin: '0 0 1.15rem',
                letterSpacing: isRtl ? 0 : '-0.015em',
              }}
            >
              {locale === 'ar' ? (
                <>
                  فن الإعلان عن <span className="editorial-italic">أجمل لحظات</span> العمر.
                </>
              ) : locale === 'en' ? (
                <>
                  The art of announcing your <span className="editorial-italic">most cherished</span> moments.
                </>
              ) : (
                <>
                  L’art d’annoncer vos <span className="editorial-italic">plus beaux</span> instants.
                </>
              )}
            </h1>

            <p
              style={{
                fontSize: '1.04rem',
                color: 'var(--ink-taupe)',
                maxWidth: '540px',
                lineHeight: 1.72,
                marginBottom: '2rem',
              }}
            >
              {ui('hero_subtitle')}
            </p>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.9rem',
                marginBottom: '2rem',
              }}
            >
              <button
                type="button"
                className="btn btn-gold"
                onClick={() => openStudio('andalusia-royal-gold')}
              >
                <Sparkles size={15} strokeWidth={1.7} />
                {ui('cta_try_studio')}
              </button>
              <a href="#collection" className="btn btn-outline">
                {ui('cta_explore')}
                <ArrowRight size={15} strokeWidth={1.6} />
              </a>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                fontSize: '0.86rem',
                color: 'var(--ink-taupe)',
                fontWeight: 500,
              }}
            >
              {[
                isRtl
                  ? 'تجربة وتعديل مجاني بالكامل قبل النشر'
                  : locale === 'en'
                    ? '100% free live customization before publishing'
                    : 'Création & aperçu en direct 100% gratuits avant publication',
                isRtl
                  ? 'دفعة واحدة بدون اشتراك (Konnect TND & EUR/CAD)'
                  : locale === 'en'
                    ? 'One-time payment, no subscription (Konnect TND & International)'
                    : 'Paiement unique sans abonnement (Konnect TND, D17 & Cartes EUR/CAD)',
                isRtl
                  ? 'دعم كامل للغة العربية والفرنسية وتعدد السهرات'
                  : locale === 'en'
                    ? 'Instant FR / عربي / EN toggle & multi-ceremony audience links'
                    : 'Bascule Bilingue FR / عربي & Multi-Événements par groupe d’invités',
              ].map((line, i) => (
                <span key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                  <span
                    style={{
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      background: 'var(--status-confirmed-bg)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Check size={11} color="#2B6142" strokeWidth={2.4} />
                  </span>
                  {line}
                </span>
              ))}
            </div>
          </motion.div>

          {/* Right Live Interactive 3D Floating Phone Simulator */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.12, ease: LUXURY_EASE }}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
            }}
          >
            {/* Couture Segmented Audience View Switcher (Replaces plain <select>) */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '0.5rem',
                marginBottom: '1.15rem',
                width: '100%',
                maxWidth: '410px',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: isRtl ? 0 : '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-taupe)',
                }}
              >
                <span
                  style={{
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: '#1F5C42',
                    boxShadow: '0 0 0 4px rgba(31, 92, 66, 0.16)',
                  }}
                />
                <span>
                  {isRtl
                    ? 'محاكاة عرض الضيوف حسب المجموعة'
                    : locale === 'en'
                      ? 'Preview guest view by audience'
                      : 'Simuler la vue par groupe d’invités'}
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Sélection du groupe d'invités"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '0.28rem',
                  width: '100%',
                  padding: '0.28rem',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.86)',
                  backdropFilter: 'blur(12px)',
                  border: '1px solid var(--surface-champagne)',
                  boxShadow: '0 8px 24px -10px rgba(20, 40, 75, 0.12)',
                }}
              >
                {[
                  {
                    code: 'all',
                    label: isRtl ? 'العائلة' : 'Famille',
                    sub: isRtl ? '3 سهرات' : '3 cérémonies',
                  },
                  {
                    code: 'outiya-mariage',
                    label: isRtl ? 'سوسة' : 'Sousse',
                    sub: isRtl ? 'سهرتان' : 'Outiya + Soirée',
                  },
                  {
                    code: 'soiree-only',
                    label: isRtl ? 'الأصدقاء' : 'Amis',
                    sub: isRtl ? 'السهرة فقط' : 'Soirée seule',
                  },
                ].map((tab) => {
                  const isActive = demoGroupCode === tab.code;
                  return (
                    <button
                      key={tab.code}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setDemoGroupCode(tab.code)}
                      style={{
                        position: 'relative',
                        border: 'none',
                        borderRadius: '999px',
                        padding: '0.46rem 0.55rem',
                        cursor: 'pointer',
                        background: isActive ? 'var(--ink-charcoal)' : 'transparent',
                        color: isActive ? '#FAF8F4' : 'var(--ink-taupe)',
                        transition: 'all 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        lineHeight: 1.15,
                        boxShadow: isActive
                          ? '0 6px 16px -4px rgba(20, 40, 75, 0.35)'
                          : 'none',
                      }}
                    >
                      <span style={{ fontSize: '0.76rem', fontWeight: 700 }}>{tab.label}</span>
                      <span
                        style={{
                          fontSize: '0.62rem',
                          fontWeight: 500,
                          color: isActive ? 'var(--brand-gold-light)' : 'var(--ink-muted)',
                          marginTop: '2px',
                        }}
                      >
                        {tab.sub}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3D Floating & Tilted Phone Stage (Straightens smoothly on hover for crisp interaction!) */}
            <div
              className="phone-pedestal-wrap"
              style={{
                perspective: '1600px',
                paddingBottom: '1.25rem',
              }}
            >
              <motion.div
                initial={{ rotateY: -9, rotateX: 3, rotateZ: 1.4 }}
                animate={{
                  y: [0, -11, 0],
                  rotateY: -9,
                  rotateX: 3,
                  rotateZ: 1.4,
                }}
                whileHover={{
                  rotateY: 0,
                  rotateX: 0,
                  rotateZ: 0,
                  y: -4,
                  transition: { duration: 0.55, ease: LUXURY_EASE },
                }}
                transition={{
                  y: { duration: 5.4, repeat: Infinity, ease: 'easeInOut' },
                  rotateY: { duration: 0.65, ease: LUXURY_EASE },
                  rotateX: { duration: 0.65, ease: LUXURY_EASE },
                  rotateZ: { duration: 0.65, ease: LUXURY_EASE },
                }}
                style={{
                  transformStyle: 'preserve-3d',
                  willChange: 'transform',
                }}
              >
                <LuxuryPhoneMockup height="min(640px, calc(100dvh - 190px))" maxWidth="min(388px, calc(100vw - 2rem))">
                  {demoProject && demoTemplate && (
                    <InvitationRenderer
                      project={demoProject}
                      template={demoTemplate}
                      activeGroupCode={demoGroupCode}
                    />
                  )}
                </LuxuryPhoneMockup>
              </motion.div>

              {/* Soft Breathing Floor Shadow Beneath Floating iPhone */}
              <motion.div
                animate={{
                  scale: [1, 0.9, 1],
                  opacity: [0.34, 0.2, 0.34],
                }}
                transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  bottom: '-4px',
                  left: '14%',
                  right: '14%',
                  height: '24px',
                  borderRadius: '50%',
                  background:
                    'radial-gradient(ellipse, rgba(20, 40, 75, 0.38) 0%, transparent 72%)',
                  filter: 'blur(11px)',
                  pointerEvents: 'none',
                }}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================================
          2. COMPACT COUTURE 3-STEP & TRUST RIBBON (Leads straight into Collection!)
         ===================================================================== */}
      <section
        style={{
          background: 'var(--surface-white)',
          borderBottom: '1px solid var(--surface-champagne)',
          padding: '1rem 0',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.85rem 1.5rem',
            fontSize: '0.82rem',
            fontWeight: 600,
            color: 'var(--ink-charcoal)',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '1.15rem' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <strong style={{ fontFamily: "'Cinzel', serif", color: 'var(--brand-gold-deep)' }}>
                01
              </strong>
              {isRtl ? 'اختر تصميمك' : 'Choisissez votre modèle'}
            </span>
            <span style={{ color: 'var(--surface-champagne)' }}>•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <strong style={{ fontFamily: "'Cinzel', serif", color: 'var(--brand-gold-deep)' }}>
                02
              </strong>
              {isRtl ? 'خصّص في 3 دقائق' : 'Personnalisez en 3 min'}
            </span>
            <span style={{ color: 'var(--surface-champagne)' }}>•</span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <strong style={{ fontFamily: "'Cinzel', serif", color: 'var(--brand-gold-deep)' }}>
                03
              </strong>
              {isRtl ? 'شارك عبر واتساب وتابع الحضور' : 'Partagez sur WhatsApp & suivez vos RSVP'}
            </span>
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.85rem',
              fontSize: '0.78rem',
              color: 'var(--ink-taupe)',
            }}
          >
            <span>
              <strong style={{ color: 'var(--brand-gold-deep)' }}>+1 200</strong>{' '}
              {isRtl ? 'حفل زفاف' : 'cérémonies'}
            </span>
            <span style={{ color: 'var(--surface-champagne)' }}>•</span>
            <span>
              <strong style={{ color: 'var(--brand-gold-deep)' }}>4.9 / 5</strong>{' '}
              {isRtl ? 'رضا العرسان' : 'satisfaction'}
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. TEMPLATE MARKETPLACE GALLERY
         ===================================================================== */}
      <section
        id="collection"
        style={{
          padding: '2.5rem 0 4.2rem',
          background: 'var(--surface-alabaster)',
          borderTop: '1px solid var(--surface-champagne)',
          borderBottom: '1px solid var(--surface-champagne)',
        }}
      >
        <div className="container">
          {/* Compact Editorial Split Header (Title Left + Tier Pills Right — Zero Wasted Space!) */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              justifyContent: 'space-between',
              gap: '1rem',
              marginBottom: '1.15rem',
            }}
          >
            <div>
              <div className="editorial-eyebrow" style={{ marginBottom: '0.25rem' }}>
                <span>{isRtl ? 'مجموعة التصاميم' : 'COLLECTION HAUTE-COUTURE'}</span>
              </div>
              <h2
                className="serif-title"
                style={{
                  fontSize: 'clamp(1.65rem, 2.4vw, 2.2rem)',
                  margin: 0,
                  lineHeight: 1.15,
                }}
              >
                {isRtl ? (
                  <>
                    اختر <span className="editorial-italic">التصميم</span> الذي يشبه قصتكما
                  </>
                ) : (
                  <>
                    Choisissez <span className="editorial-italic">l’écrin</span> de votre événement
                  </>
                )}
              </h2>
            </div>

            {/* Clean Edition Tier Pills Aligned Right */}
            <div
              style={{
                display: 'inline-flex',
                gap: '0.25rem',
                padding: '0.24rem',
                borderRadius: '999px',
                background: 'var(--surface-white)',
                border: '1px solid var(--surface-champagne)',
              }}
            >
              {(
                [
                  { id: 'all', label: isRtl ? 'الكل' : 'Toutes' },
                  { id: 'essentiel', label: 'Essentiel' },
                  { id: 'prestige', label: 'Prestige' },
                  { id: 'royal', label: 'Royal' },
                ] as const
              ).map((tierOpt) => {
                const active = selectedTier === tierOpt.id;
                return (
                  <button
                    key={tierOpt.id}
                    type="button"
                    onClick={() => setSelectedTier(tierOpt.id)}
                    style={{
                      border: 'none',
                      borderRadius: '999px',
                      padding: '0.34rem 0.78rem',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      background: active ? 'var(--brand-gold-gradient)' : 'transparent',
                      color: active ? '#14284B' : 'var(--ink-taupe)',
                      transition: 'all 0.2s',
                    }}
                  >
                    {tierOpt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tight Category Filter Strip */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.4rem',
              marginBottom: '1.65rem',
              paddingBottom: '1rem',
              borderBottom: '1px solid var(--surface-champagne)',
            }}
          >
            {categories.map((cat) => {
              const count =
                cat.code === 'all'
                  ? templates.length
                  : templates.filter((item) => item.category === cat.code).length;
              const isSelected = selectedCategory === cat.code;
              return (
                <button
                  key={cat.code}
                  type="button"
                  onClick={() => setSelectedCategory(cat.code)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.42rem 0.92rem',
                    borderRadius: '999px',
                    border: isSelected
                      ? '1px solid var(--ink-charcoal)'
                      : '1px solid var(--surface-champagne)',
                    background: isSelected ? 'var(--ink-charcoal)' : 'var(--surface-white)',
                    color: isSelected ? 'var(--surface-ivory)' : 'var(--ink-taupe)',
                    fontWeight: 600,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    transition: 'all 0.22s ease',
                  }}
                >
                  <span>
                    {locale === 'ar' ? cat.labelAr : locale === 'en' ? cat.labelEn : cat.labelFr}
                  </span>
                  <span
                    style={{
                      fontSize: '0.69rem',
                      opacity: isSelected ? 0.8 : 0.65,
                      color: isSelected ? 'var(--brand-gold-light)' : 'var(--ink-muted)',
                    }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Templates Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
              gap: '2rem',
            }}
          >
            {filteredTemplates.map((tpl) => {
              const opening = getOpeningMeta(tpl.envelope.type);
              const activePalId = selectedPalettes[tpl.slug] || tpl.colorPalettes?.[0]?.id;
              const activePal =
                tpl.colorPalettes.find((p) => p.id === activePalId) || tpl.colorPalettes?.[0];
              const cardBg = activePal?.tokens['--tpl-bg-primary'] || tpl.themeTokens['--tpl-bg-primary'];
              const cardInk = activePal?.tokens['--tpl-ink-primary'] || tpl.themeTokens['--tpl-ink-primary'];
              const cardGold = activePal?.tokens['--tpl-accent-gold'] || tpl.themeTokens['--tpl-accent-gold'];
              const resolvedThumb =
                tpl.slug === 'sidi-bou-azure' ? '/assets/envelope/sidi-bou-door.jpg' : tpl.thumbnailUrl;
              const previewHeadline =
                tpl.category === 'birthday'
                  ? 'Lina · 30 Ans'
                  : tpl.category === 'baby'
                    ? 'Bienvenue Adam'
                    : tpl.category === 'engagement'
                      ? 'Nour & Aziz'
                      : 'Yasmine & Mehdi';

              // Match the back envelope layer to each template's real 3D unboxing texture
              const envBgImage =
                tpl.envelope.type === 'tunisian-studded-door'
                  ? `url('/assets/envelope/sidi-bou-door.jpg')`
                  : tpl.envelope.type === 'velvet-pocket-ribbon'
                    ? `linear-gradient(155deg, ${tpl.envelope.envelopeColor}88, rgba(8,16,34,0.55)), url('/assets/envelope/velvet-royal-navy.jpg')`
                    : tpl.envelope.type === 'floral-gatefold'
                      ? `url('/assets/envelope/brocade-gold-damask.jpg')`
                      : tpl.envelope.type === 'minimal-arch-card'
                        ? 'linear-gradient(145deg, rgba(255,255,255,0.88), rgba(235,241,248,0.72))'
                        : `linear-gradient(145deg, ${tpl.envelope.envelopeColor}E0, ${tpl.envelope.envelopeColor}F5), url('/assets/envelope/paper-cotton-ivory.jpg')`;

              return (
                <article key={tpl.slug} className="tpl-card">
                  {/* 2-Piece Fanned Luxury Stationery Suite Stage (Fans apart on hover!) */}
                  <div
                    className="tpl-card-media"
                    style={{
                      background: `radial-gradient(circle at 50% 35%, #FFFFFF 0%, ${tpl.envelope.envelopeColor}22 100%)`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '2.5rem 1.4rem 1.55rem',
                    }}
                  >
                    {/* Back Piece: Real Textured 3D Envelope / Door / Velvet Sleeve */}
                    <div
                      className="suite-envelope-back"
                      style={{
                        position: 'absolute',
                        width: '164px',
                        height: '220px',
                        borderRadius:
                          tpl.envelope.type === 'tunisian-studded-door' ||
                          tpl.envelope.type === 'minimal-arch-card'
                            ? '82px 82px 12px 12px'
                            : '12px',
                        backgroundColor: tpl.envelope.envelopeColor,
                        backgroundImage: envBgImage,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        border: `1.5px solid ${cardGold}`,
                        boxShadow: '0 18px 36px -10px rgba(15, 31, 61, 0.34)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {/* Mini Sculpted Wax Seal on Back Envelope */}
                      <span
                        style={{
                          width: '32px',
                          height: '32px',
                          borderRadius: '50%',
                          background: `radial-gradient(circle at 30% 25%, rgba(255,255,255,0.45), ${tpl.envelope.waxSealColor} 50%, #1c1008 100%)`,
                          border: '1px solid rgba(255,240,210,0.55)',
                          boxShadow: '0 4px 10px rgba(0,0,0,0.35)',
                        }}
                      />
                    </div>

                    {/* Front Piece: Embossed Vertical Invitation Card */}
                    <div
                      className="suite-card-front"
                      style={{
                        width: '172px',
                        height: '234px',
                        borderRadius: '14px',
                        background: cardBg,
                        border: `1.5px solid ${cardGold}`,
                        boxShadow: '0 22px 44px -12px rgba(15, 31, 61, 0.3)',
                        padding: '0.52rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'center',
                        position: 'relative',
                        overflow: 'hidden',
                        zIndex: 2,
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '128px',
                          borderRadius: '68px 68px 6px 6px',
                          overflow: 'hidden',
                          border: `1px solid ${cardGold}`,
                        }}
                      >
                        <img
                          src={resolvedThumb}
                          alt={t(tpl.nameI18n)}
                          loading="lazy"
                          decoding="async"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                      <div style={{ padding: '0.32rem 0.2rem 0.18rem' }}>
                        <div
                          style={{
                            fontSize: '0.5rem',
                            letterSpacing: '0.16em',
                            textTransform: 'uppercase',
                            color: cardGold,
                            fontWeight: 700,
                          }}
                        >
                          {tpl.category === 'birthday'
                            ? 'SOIRÉE GALA'
                            : tpl.category === 'baby'
                              ? 'BABY SHOWER'
                              : tpl.category === 'engagement'
                                ? 'FIANÇAILLES'
                                : 'INVITATION'}
                        </div>
                        <div
                          style={{
                            fontFamily: 'var(--font-heading-ltr)',
                            fontSize: '0.96rem',
                            fontWeight: 600,
                            color: cardInk,
                            lineHeight: 1.2,
                            marginTop: '2px',
                          }}
                        >
                          {previewHeadline}
                        </div>
                        <div
                          style={{
                            marginTop: '4px',
                            display: 'inline-block',
                            width: '24px',
                            height: '1.5px',
                            background: cardGold,
                          }}
                        />
                      </div>
                    </div>

                    {/* Single Refined Edition & Price Pill (Decluttered top!) */}
                    <span
                      style={{
                        position: 'absolute',
                        top: '0.85rem',
                        insetInlineStart: '0.85rem',
                        padding: '0.28rem 0.75rem',
                        borderRadius: '999px',
                        background: 'rgba(15, 31, 61, 0.88)',
                        color: '#E8D4B0',
                        fontSize: '0.67rem',
                        fontWeight: 700,
                        letterSpacing: '0.06em',
                        backdropFilter: 'blur(8px)',
                        zIndex: 4,
                      }}
                    >
                      {tpl.tier.toUpperCase()} • {getPlanPrice(tpl.tier).formatted}
                    </span>

                    {/* Discreet Single Language Pill */}
                    <span
                      style={{
                        position: 'absolute',
                        top: '0.85rem',
                        insetInlineEnd: '0.85rem',
                        padding: '0.22rem 0.6rem',
                        borderRadius: '999px',
                        background: 'rgba(255, 255, 255, 0.88)',
                        color: 'var(--ink-taupe)',
                        fontSize: '0.64rem',
                        fontWeight: 700,
                        backdropFilter: 'blur(6px)',
                        zIndex: 4,
                      }}
                    >
                      {tpl.supportedLanguages.map((l) => (l === 'ar' ? 'عربي' : l.toUpperCase())).join(' · ')}
                    </span>

                    {/* Glassmorphic Hover Quick Preview */}
                    <div className="tpl-card-quick-overlay" style={{ zIndex: 5 }}>
                      <button
                        type="button"
                        onClick={() => setModalTemplate(tpl)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.45rem',
                          padding: '0.58rem 1.25rem',
                          borderRadius: '999px',
                          border: '1px solid rgba(250, 248, 244, 0.65)',
                          background: 'rgba(15, 31, 61, 0.84)',
                          backdropFilter: 'blur(10px)',
                          color: '#FAF8F4',
                          fontSize: '0.79rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        <Eye size={14} />
                        {isRtl ? 'معاينة حية 3D' : 'Tester l’ouverture 3D'}
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      padding: '1.5rem',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        color: 'var(--brand-gold-deep)',
                        marginBottom: '0.4rem',
                      }}
                    >
                      {opening.icon}
                      <span>{opening.label}</span>
                    </div>

                    <h3
                      className="serif-title"
                      style={{ fontSize: '1.4rem', marginBottom: '0.45rem' }}
                    >
                      {t(tpl.nameI18n)}
                    </h3>
                    <p
                      style={{
                        fontSize: '0.88rem',
                        color: 'var(--ink-taupe)',
                        marginBottom: '1.15rem',
                        flex: 1,
                      }}
                    >
                      {t(tpl.descriptionI18n)}
                    </p>

                    {/* Interactive Palette Swatches */}
                    {(() => {
                      const activePalId =
                        selectedPalettes[tpl.slug] || tpl.colorPalettes?.[0]?.id;
                      const activePal = tpl.colorPalettes.find((p) => p.id === activePalId);
                      return (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            marginBottom: '1.25rem',
                          }}
                        >
                          {tpl.colorPalettes.map((pal) => (
                            <button
                              key={pal.id}
                              type="button"
                              className="palette-swatch-btn"
                              data-active={activePalId === pal.id}
                              title={t(pal.nameI18n)}
                              aria-label={t(pal.nameI18n)}
                              onClick={() =>
                                setSelectedPalettes((prev) => ({
                                  ...prev,
                                  [tpl.slug]: pal.id,
                                }))
                              }
                              style={{
                                background: pal.tokens['--tpl-bg-primary'],
                                border: `2.5px solid ${pal.tokens['--tpl-accent-gold']}`,
                              }}
                            />
                          ))}
                          <span
                            style={{
                              fontSize: '0.73rem',
                              color: 'var(--ink-taupe)',
                              fontWeight: 500,
                              marginInlineStart: '0.2rem',
                            }}
                          >
                            {activePal ? t(activePal.nameI18n) : `${tpl.colorPalettes.length} palettes`}
                          </span>
                        </div>
                      );
                    })()}

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '0.65rem',
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setModalTemplate(tpl)}
                      >
                        <Eye size={14} />
                        {isRtl ? 'معاينة' : 'Aperçu Live'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => openStudio(tpl.slug)}
                      >
                        <Sparkles size={14} />
                        {isRtl ? 'تخصيص' : 'Personnaliser'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. ASYMMETRIC COUTURE BENTO GRID — SIGNATURE CAPABILITIES
         ===================================================================== */}
      <section
        style={{
          padding: '4.5rem 0',
          background: 'var(--surface-alabaster)',
          borderBottom: '1px solid var(--surface-champagne)',
        }}
      >
        <div className="container">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, ease: LUXURY_EASE }}
            style={{ textAlign: 'center', maxWidth: '660px', margin: '0 auto 2.8rem' }}
          >
            <div className="editorial-eyebrow">
              <span>{isRtl ? 'لماذا EVINORA' : 'SAVOIR-FAIRE DIGITAL'}</span>
            </div>
            <h2
              className="serif-title"
              style={{ fontSize: 'clamp(1.9rem, 3vw, 2.6rem)', margin: '0.6rem 0' }}
            >
              {isRtl ? (
                <>
                  مصممة خصيصاً <span className="editorial-italic">لتقاليدنا</span> ومعايير الفخامة
                </>
              ) : (
                <>
                  Pensée pour la richesse de <span className="editorial-italic">vos cérémonies</span>
                </>
              )}
            </h2>
            <div className="hairline-divider" />
          </motion.div>

          <div className="bento-grid">
            {/* Bento 1: Multi-Events & Sub-Groups (Wide) */}
            <motion.div
              className="bento-card bento-span-7"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: LUXURY_EASE }}
            >
              <div>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: 'var(--surface-alabaster)',
                    border: '1px solid var(--surface-champagne)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--brand-gold-deep)',
                    marginBottom: '1rem',
                  }}
                >
                  <Layers size={20} strokeWidth={1.6} />
                </div>
                <h3 className="serif-title" style={{ fontSize: '1.42rem', marginBottom: '0.55rem' }}>
                  {isRtl ? 'تعدد السهرات ومجموعات الضيوف الذكية' : 'Multi-Événements & Sous-Groupes Intelligents'}
                </h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-taupe)', maxWidth: '520px' }}>
                  {isRtl
                    ? 'اجمع الحنة، الوطية والزفاف في دعوة واحدة. أرسل رابطاً للعائلة المقربة (3 سهرات) ورابطاً للزملاء (السهرة فقط).'
                    : 'Réunissez votre Henné, Outiya et Soirée de Mariage dans un seul projet. Générez un lien WhatsApp pour la famille proche et un autre pour les collègues.'}
                </p>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1.35rem' }}>
                {[
                  { label: isRtl ? 'الحنة • العائلة' : 'Henné • Famille', active: true },
                  { label: isRtl ? 'الوطية • سوسة' : 'Outiya • Sousse', active: true },
                  { label: isRtl ? 'سهرة الزفاف • الجميع' : 'Soirée • Tous les invités', active: false },
                ].map((chip, idx) => (
                  <span
                    key={idx}
                    style={{
                      padding: '0.4rem 0.85rem',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      fontWeight: 600,
                      background: chip.active ? 'var(--ink-charcoal)' : 'var(--surface-alabaster)',
                      color: chip.active ? 'var(--brand-gold-light)' : 'var(--ink-taupe)',
                      border: '1px solid var(--surface-champagne)',
                    }}
                  >
                    {chip.label}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Bento 2: Bilingual FR / AR / EN + Hanging Festive Gold Lanterns */}
            <motion.div
              className="bento-card bento-span-5"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.08, ease: LUXURY_EASE }}
              style={{
                background: 'linear-gradient(155deg, #0F1F3D 0%, #1B3664 100%)',
                color: '#F7F9FC',
                borderColor: 'rgba(194, 162, 110, 0.42)',
              }}
            >
              {/* Delicate Hanging Festive Gold Brass Lanterns */}
              <motion.svg
                aria-hidden="true"
                viewBox="0 0 120 130"
                animate={{ rotate: [-2.2, 2.2, -2.2] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                style={{
                  position: 'absolute',
                  top: 0,
                  insetInlineEnd: '14px',
                  width: '92px',
                  height: 'auto',
                  opacity: 0.82,
                  transformOrigin: 'top center',
                  pointerEvents: 'none',
                }}
              >
                <defs>
                  <radialGradient id="lanternGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFE9B5" stopOpacity="0.9" />
                    <stop offset="55%" stopColor="#D4AF37" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
                  </radialGradient>
                </defs>
                {/* Tall Lantern */}
                <line x1="38" y1="0" x2="38" y2="48" stroke="#DFC9A8" strokeWidth="1" />
                <circle cx="38" cy="72" r="24" fill="url(#lanternGlow)" />
                <path
                  d="M38 48 L46 58 L44 82 L38 89 L32 82 L30 58 Z"
                  fill="rgba(232, 212, 176, 0.14)"
                  stroke="#E8D4B0"
                  strokeWidth="1.2"
                />
                <circle cx="38" cy="69" r="3.2" fill="#FFF3D1" />
                {/* Short Lantern */}
                <line x1="84" y1="0" x2="84" y2="26" stroke="#DFC9A8" strokeWidth="1" />
                <circle cx="84" cy="46" r="19" fill="url(#lanternGlow)" />
                <path
                  d="M84 26 L90 35 L89 55 L84 61 L79 55 L78 35 Z"
                  fill="rgba(232, 212, 176, 0.14)"
                  stroke="#E8D4B0"
                  strokeWidth="1.1"
                />
                <circle cx="84" cy="44" r="2.6" fill="#FFF3D1" />
              </motion.svg>
              <div>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: 'rgba(213, 188, 147, 0.12)',
                    border: '1px solid rgba(213, 188, 147, 0.3)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#DFC9A8',
                    marginBottom: '1rem',
                  }}
                >
                  <Globe size={20} strokeWidth={1.6} />
                </div>
                <h3 className="serif-title" style={{ fontSize: '1.4rem', color: '#FAF8F4', marginBottom: '0.55rem' }}>
                  {isRtl ? 'ثنائية اللغة الفورية (عربي / FR / EN)' : 'Bilingue FR / عربي & Diaspora'}
                </h3>
                <p style={{ fontSize: '0.88rem', color: '#C5BDB2' }}>
                  {isRtl
                    ? 'يختار كل ضيف لغته بنقرة واحدة مع خط عربي أصيل واتجاه RTL متقن.'
                    : 'Vos invités basculent en un clic entre le Français, l’Arabe calligraphié (RTL natif) et l’Anglais. Idéal entre Tunis, Paris et Montréal.'}
                </p>
              </div>
              <div
                style={{
                  display: 'flex',
                  gap: '0.45rem',
                  marginTop: '1.35rem',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                }}
              >
                {['FR', 'عربي', 'EN'].map((lang) => (
                  <span
                    key={lang}
                    style={{
                      padding: '0.35rem 0.85rem',
                      borderRadius: '999px',
                      border: '1px solid rgba(213, 188, 147, 0.45)',
                      color: '#DFC9A8',
                    }}
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Bento 3: Personalized Wax Seal & WhatsApp RSVP */}
            <motion.div
              className="bento-card bento-span-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.12, ease: LUXURY_EASE }}
            >
              <div>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: 'var(--surface-alabaster)',
                    border: '1px solid var(--surface-champagne)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--brand-gold-deep)',
                    marginBottom: '1rem',
                  }}
                >
                  <MessageCircle size={20} strokeWidth={1.6} />
                </div>
                <h3 className="serif-title" style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
                  {isRtl ? 'روابط اسمية ومتابعة RSVP عبر واتساب' : 'Liens Nominatifs & Suivi RSVP en Direct'}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-taupe)' }}>
                  {isRtl
                    ? 'رحّب بكل ضيف باسمه على الدعوة، حدّد عدد المرافقين المسموح به، وصدّر قائمة الحضور بنقرة واحدة إلى Excel.'
                    : 'Accueillez chaque invité par son nom (« Pour Dr. Karim & Amira »), plafonnez le nombre d’accompagnants et exportez votre plan de table en Excel.'}
                </p>
              </div>
            </motion.div>

            {/* Bento 4: Music & Tactile Unboxing */}
            <motion.div
              className="bento-card bento-span-6"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, delay: 0.16, ease: LUXURY_EASE }}
            >
              <div>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '12px',
                    background: 'var(--surface-alabaster)',
                    border: '1px solid var(--surface-champagne)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--brand-gold-deep)',
                    marginBottom: '1rem',
                  }}
                >
                  <Music size={20} strokeWidth={1.6} />
                </div>
                <h3 className="serif-title" style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
                  {isRtl ? 'موسيقى مخصصة وفتح سينمائي للدعوة' : 'Ouverture Cinématique & Ambiance Musicale'}
                </h3>
                <p style={{ fontSize: '0.88rem', color: 'var(--ink-taupe)' }}>
                  {isRtl
                    ? 'اختر من مكتبتنا الموسيقية الراقية أو أضف أغنيتكما الخاصة (MP3) لتشتغل بنعومة لحظة كسر ختم الشمع.'
                    : 'Choisissez un piano classique de notre bibliothèque studio ou importez votre propre chanson MP3, déclenchée en douceur dès l’ouverture du sceau de cire.'}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. COMMENT ÇA MARCHE (01 — 02 — 03 EDITORIAL PROCESS)
         ===================================================================== */}
      <section id="comment-ca-marche" style={{ padding: '4.5rem 0', background: 'var(--surface-ivory)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 3rem' }}>
            <div className="editorial-eyebrow">
              <span>{isRtl ? 'في ثلاث خطوات بسيطة' : 'EXPÉRIENCE SANS FRICTION'}</span>
            </div>
            <h2 className="serif-title" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.55rem)', margin: '0.6rem 0' }}>
              {isRtl ? 'دعوتك جاهزة في أقل من 3 دقائق' : 'Votre invitation prête en 3 minutes'}
            </h2>
            <div className="hairline-divider" />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '2rem',
            }}
          >
            {[
              {
                num: '01',
                title: isRtl ? 'اختر التصميم المناسب' : 'Choisissez votre écrin',
                desc: isRtl
                  ? 'تصفّح مجموعتنا المستوحاة من التراث التونسي والفخامة الباريسية وجرّب الفتح الحي فوراً.'
                  : 'Parcourez notre collection inspirée du patrimoine tunisien et de l’éditorial parisien, et testez l’ouverture en direct.',
              },
              {
                num: '02',
                title: isRtl ? 'خصّص تفاصيل زفافك' : 'Personnalisez en direct',
                desc: isRtl
                  ? 'أضف أسماءكما، صوركما، السهرات، روابط Google Maps والموسيقى مع معاينة فورية.'
                  : 'Modifiez prénoms, photo, cérémonies, itinéraires GPS et musique dans le Studio Hybride avec rendu temps réel.',
              },
              {
                num: '03',
                title: isRtl ? 'شارك عبر واتساب وتابع الحضور' : 'Partagez & suivez vos RSVP',
                desc: isRtl
                  ? 'أرسل رابطاً واحداً أو روابط اسمية لكل عائلة، وتابع التأكيدات والتهاني لحظة بلحظة.'
                  : 'Envoyez vos liens nominatifs sur WhatsApp et suivez confirmations, accompagnants et livre d’or depuis votre Espace Mariés.',
              },
            ].map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: i * 0.08, ease: LUXURY_EASE }}
                style={{
                  padding: '2rem 1.75rem',
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-lg)',
                  boxShadow: 'var(--shadow-soft)',
                }}
              >
                <div
                  style={{
                    fontFamily: "'Cinzel', serif",
                    fontSize: '2.1rem',
                    fontWeight: 500,
                    color: 'var(--brand-gold-primary)',
                    lineHeight: 1,
                    marginBottom: '1rem',
                  }}
                >
                  {step.num}
                </div>
                <h3 className="serif-title" style={{ fontSize: '1.32rem', marginBottom: '0.55rem' }}>
                  {step.title}
                </h3>
                <p style={{ fontSize: '0.89rem', color: 'var(--ink-taupe)', lineHeight: 1.68 }}>
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. PAPER VS EVINORA DIGITAL COMPARISON
         ===================================================================== */}
      <section style={{ padding: '4.5rem 0', background: 'var(--surface-ivory)' }}>
        <div className="container" style={{ maxWidth: '960px' }}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.6rem' }}>
            <div className="editorial-eyebrow">
              <span>{isRtl ? 'مقارنة شفافة' : 'CHOIX ÉCLAIRÉ'}</span>
            </div>
            <h2 className="serif-title" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', margin: '0.6rem 0' }}>
              {isRtl ? (
                <>
                  الدعوة الورقية مقابل <span className="editorial-italic">EVINORA</span>
                </>
              ) : (
                <>
                  Faire-part papier vs <span className="editorial-italic">EVINORA</span>
                </>
              )}
            </h2>
            <div className="hairline-divider" />
          </div>

          <div className="compare-grid">
            {/* Header Row */}
            <div
              style={{
                padding: '1.1rem 1.35rem',
                background: 'var(--surface-alabaster)',
                fontWeight: 700,
                fontSize: '0.82rem',
                color: 'var(--ink-taupe)',
                borderBottom: '1px solid var(--surface-champagne)',
              }}
            >
              {isRtl ? 'المعيار' : 'Critère'}
            </div>
            <div
              style={{
                padding: '1.1rem 1rem',
                background: 'var(--surface-alabaster)',
                fontWeight: 700,
                fontSize: '0.82rem',
                color: 'var(--ink-taupe)',
                textAlign: 'center',
                borderBottom: '1px solid var(--surface-champagne)',
              }}
            >
              {isRtl ? 'الدعوة الورقية التقليدية' : 'Papier Classique'}
            </div>
            <div
              style={{
                padding: '1.1rem 1rem',
                background: 'var(--surface-obsidian)',
                fontWeight: 700,
                fontSize: '0.82rem',
                color: '#DFC9A8',
                textAlign: 'center',
                letterSpacing: isRtl ? 0 : '0.08em',
                borderBottom: '1px solid rgba(182, 154, 114, 0.35)',
              }}
            >
              EVINORA DIGITAL
            </div>

            {comparisonRows.map((row, idx) => (
              <React.Fragment key={idx}>
                <div
                  style={{
                    padding: '1rem 1.35rem',
                    fontWeight: 600,
                    fontSize: '0.88rem',
                    borderBottom: idx < comparisonRows.length - 1 ? '1px solid var(--surface-champagne)' : 'none',
                  }}
                >
                  {row.criteria}
                </div>
                <div
                  style={{
                    padding: '1rem',
                    textAlign: 'center',
                    fontSize: '0.85rem',
                    color: 'var(--ink-muted)',
                    borderBottom: idx < comparisonRows.length - 1 ? '1px solid var(--surface-champagne)' : 'none',
                  }}
                >
                  {row.paper}
                </div>
                <div
                  style={{
                    padding: '1rem',
                    textAlign: 'center',
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    color: 'var(--status-confirmed-ink)',
                    background: 'rgba(235, 243, 238, 0.42)',
                    borderBottom: idx < comparisonRows.length - 1 ? '1px solid var(--surface-champagne)' : 'none',
                  }}
                >
                  {row.evinora}
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          7. TESTIMONIALS — REAL COUPLES (TUNISIA & DIASPORA) + WATERCOLOR FLORALS
         ===================================================================== */}
      <section
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '4.8rem 0',
          background: 'var(--surface-alabaster)',
          borderTop: '1px solid var(--surface-champagne)',
          borderBottom: '1px solid var(--surface-champagne)',
        }}
      >
        {/* Watercolor Olive Branch (Bottom-Left Edge) */}
        <motion.img
          src="/assets/botanicals/olive-branch.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="botanical-edge"
          animate={{ rotate: [0, 1.4, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            bottom: '-24px',
            left: '-30px',
            width: '250px',
            transformOrigin: 'bottom left',
          }}
        />
        {/* Watercolor Jasmine Branch (Right Edge) */}
        <motion.img
          src="/assets/botanicals/jasmine-branch.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="botanical-edge"
          animate={{ rotate: [0, -1.5, 0] }}
          transition={{ duration: 7.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            top: '20px',
            right: '-24px',
            width: '255px',
            transformOrigin: 'center right',
          }}
        />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', maxWidth: '640px', margin: '0 auto 2.8rem' }}>
            <div className="editorial-eyebrow">
              <span>{isRtl ? 'شهادات العرسان' : 'ILS NOUS ONT FAIT CONFIANCE'}</span>
            </div>
            <h2 className="serif-title" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.5rem)', margin: '0.6rem 0' }}>
              {isRtl ? 'قصص نجاح من تونس والعالم' : 'Des mariés conquis, de Tunis à Montréal'}
            </h2>
            <div className="hairline-divider" />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '1.65rem',
            }}
          >
            {testimonials.map((item, idx) => (
              <motion.blockquote
                key={idx}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: idx * 0.08, ease: LUXURY_EASE }}
                style={{
                  background: 'var(--surface-white)',
                  border: '1px solid var(--surface-champagne)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '1.9rem',
                  boxShadow: 'var(--shadow-soft)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '0.2rem', marginBottom: '1rem', color: '#B69A72' }}>
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star key={s} size={14} fill="#B69A72" strokeWidth={1.5} />
                    ))}
                  </div>
                  <p
                    style={{
                      fontFamily: isRtl ? 'var(--font-ui-rtl)' : 'var(--font-editorial-ltr)',
                      fontSize: isRtl ? '0.93rem' : '1.12rem',
                      lineHeight: 1.65,
                      color: 'var(--ink-charcoal)',
                      marginBottom: '1.4rem',
                    }}
                  >
                    « {item.quote} »
                  </p>
                </div>
                <div style={{ borderTop: '1px solid var(--surface-champagne)', paddingTop: '0.9rem' }}>
                  <div className="serif-title" style={{ fontSize: '1.05rem' }}>
                    {item.couple}
                  </div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--brand-gold-deep)', fontWeight: 600 }}>
                    {item.meta}
                  </div>
                </div>
              </motion.blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          8. 3-TIER GEO-AWARE PRICING SECTION
         ===================================================================== */}
      <section
        id="tarifs"
        style={{
          padding: '4.8rem 0',
          background: 'var(--surface-ivory)',
        }}
      >
        <div className="container">
          <div style={{ textAlign: 'center', maxWidth: '680px', margin: '0 auto 3rem' }}>
            <div className="editorial-eyebrow">
              <span>{isRtl ? 'أسعار شفافة • بدون اشتراك' : 'TARIFICATION TRANSPARENTE • SANS ABONNEMENT'}</span>
            </div>
            <h2
              className="serif-title"
              style={{
                fontSize: 'clamp(1.9rem, 3vw, 2.65rem)',
                margin: '0.65rem 0',
              }}
            >
              {isRtl ? 'دفعة واحدة لذكرى تدوم للأبد' : 'Un paiement unique pour un souvenir impérissable'}
            </h2>
            <p style={{ color: 'var(--ink-taupe)', fontSize: '0.95rem' }}>
              {isRtl
                ? 'صمّم وعاين دعوتك مجاناً. لا تدفع إلا عند تفعيل الرابط الرسمي لضيوفك.'
                : 'Créez et personnalisez gratuitement votre invitation. Vous ne réglez qu’au moment d’activer votre lien officiel pour vos invités.'}
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
              gap: '1.75rem',
              alignItems: 'stretch',
            }}
          >
            {/* ESSENTIEL */}
            <div
              style={{
                background: 'var(--surface-white)',
                border: '1px solid var(--surface-champagne)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.1rem 1.8rem',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--shadow-soft)',
              }}
            >
              <h3 className="serif-title" style={{ fontSize: '1.55rem' }}>
                Essentiel
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-taupe)', marginBottom: '1.15rem' }}>
                Idéal pour Fiançailles, Anniversaire ou Cérémonie unique
              </p>
              <div className="serif-title" style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1.1 }}>
                {getPlanPrice('essentiel').formatted}
              </div>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--brand-gold-deep)',
                  fontWeight: 600,
                  marginBottom: '1.4rem',
                }}
              >
                Paiement unique • Valable 6 mois
              </span>
              <ul
                style={{
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.68rem',
                  fontSize: '0.88rem',
                  marginBottom: '1.8rem',
                  flex: 1,
                }}
              >
                {[
                  'Modèles Collection Essentiel',
                  '1 cérémonie avec itinéraire Google Maps',
                  'Enveloppe animée avec sceau de cire & musique',
                  '1 langue au choix (FR, Arabe ou EN)',
                  'Formulaire RSVP (jusqu’à 150 invités)',
                ].map((feat, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <Check size={15} color="#967851" style={{ marginTop: '3px', flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn-outline"
                style={{ width: '100%' }}
                onClick={() => openStudio('parisian-atelier-minimal')}
              >
                Commencer gratuitement
              </button>
            </div>

            {/* PRESTIGE (MOST POPULAR) */}
            <div
              style={{
                position: 'relative',
                background: 'var(--surface-white)',
                border: '2px solid var(--brand-gold-primary)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.1rem 1.8rem',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--shadow-elevated)',
                transform: 'translateY(-6px)',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '-13px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--brand-gold-gradient)',
                  color: '#1C1A17',
                  fontSize: '0.69rem',
                  fontWeight: 800,
                  letterSpacing: '0.08em',
                  padding: '0.3rem 1rem',
                  borderRadius: '999px',
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                }}
              >
                <Sparkles size={12} />
                LE PLUS CHOISI PAR LES MARIÉS
              </div>
              <h3 className="serif-title" style={{ fontSize: '1.55rem' }}>
                Prestige
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-taupe)', marginBottom: '1.15rem' }}>
                Le pack Mariage Complet (Henné, Outiya &amp; Mariage)
              </p>
              <div className="serif-title" style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1.1 }}>
                {getPlanPrice('prestige').formatted}
              </div>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--brand-gold-deep)',
                  fontWeight: 600,
                  marginBottom: '1.4rem',
                }}
              >
                Paiement unique • Valable 12 mois
              </span>
              <ul
                style={{
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.68rem',
                  fontSize: '0.88rem',
                  marginBottom: '1.8rem',
                  flex: 1,
                }}
              >
                {[
                  'Tous les modèles Prestige & Culturels',
                  'Jusqu’à 4 cérémonies (Henné, Outiya, Mairie, Soirée)',
                  'Groupes d’invités intelligents (liens filtrés)',
                  'Bascule Bilingue en direct (FR | عربي)',
                  'Invités illimités, liens nominatifs & export Excel',
                  'Musique personnalisée & Livre d’Or (Mabrouk)',
                ].map((feat, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <Check size={15} color="#2B6142" style={{ marginTop: '3px', flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn-gold"
                style={{ width: '100%' }}
                onClick={() => openStudio('andalusia-royal-gold')}
              >
                Créer mon faire-part Prestige
              </button>
            </div>

            {/* ROYAL */}
            <div
              style={{
                background: 'var(--surface-white)',
                border: '1px solid var(--surface-champagne)',
                borderRadius: 'var(--radius-lg)',
                padding: '2.1rem 1.8rem',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: 'var(--shadow-soft)',
              }}
            >
              <h3 className="serif-title" style={{ fontSize: '1.55rem' }}>
                Royal &amp; Sur-Mesure
              </h3>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-taupe)', marginBottom: '1.15rem' }}>
                Expérience VIP, Porte de Sidi Bou Saïd &amp; Options Jour-J
              </p>
              <div className="serif-title" style={{ fontSize: '2.6rem', fontWeight: 700, lineHeight: 1.1 }}>
                {getPlanPrice('royal').formatted}
              </div>
              <span
                style={{
                  fontSize: '0.78rem',
                  color: 'var(--brand-gold-deep)',
                  fontWeight: 600,
                  marginBottom: '1.4rem',
                }}
              >
                Paiement unique • Valable 24 mois
              </span>
              <ul
                style={{
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.68rem',
                  fontSize: '0.88rem',
                  marginBottom: '1.8rem',
                  flex: 1,
                }}
              >
                {[
                  'Tout le pack Prestige inclus',
                  'Modèles Exclusifs 3D (Porte Sidi Bou Saïd & Écrin Velours)',
                  'Multilingue complet (FR + عربي + EN)',
                  'Module Liste de Mariage / Cadeau & RIB intégré',
                  'Double GPS Google Maps + Waze & export Calendrier',
                  'Accompagnement personnalisé Conciergerie WhatsApp VIP',
                ].map((feat, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                    <Check size={15} color="#967851" style={{ marginTop: '3px', flexShrink: 0 }} />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="btn btn-primary"
                style={{ width: '100%' }}
                onClick={() => openStudio('sidi-bou-azure')}
              >
                Choisir l’édition Royal
              </button>
            </div>
          </div>

          {/* Trust Micro-strip under Pricing */}
          <div
            style={{
              marginTop: '2.2rem',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '1.5rem',
              fontSize: '0.82rem',
              color: 'var(--ink-taupe)',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={15} color="#967851" />
              Paiement 100% sécurisé Konnect &amp; D17
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Clock size={15} color="#967851" />
              Activation immédiate 24h/24
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Users size={15} color="#967851" />
              Aucun compte requis pour vos invités
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={15} color="#967851" />
              Itinéraires GPS intégrés
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          9. INTERACTIVE FAQ ACCORDION
         ===================================================================== */}
      <section
        id="faq"
        style={{
          position: 'relative',
          overflow: 'hidden',
          padding: '4.5rem 0 5.2rem',
          background: 'var(--surface-alabaster)',
          borderTop: '1px solid var(--surface-champagne)',
        }}
      >
        <motion.img
          src="/assets/botanicals/jasmine-branch.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="botanical-edge"
          animate={{ rotate: [0, -1.2, 0] }}
          transition={{ duration: 8.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            bottom: '-18px',
            right: '-28px',
            width: '235px',
            transformOrigin: 'bottom right',
          }}
        />
        <div className="container" style={{ maxWidth: '820px', position: 'relative', zIndex: 1 }}>
          <div style={{ textAlign: 'center', marginBottom: '2.6rem' }}>
            <div className="editorial-eyebrow">
              <span>{isRtl ? 'الأسئلة الشائعة' : 'QUESTIONS FRÉQUENTES'}</span>
            </div>
            <h2 className="serif-title" style={{ fontSize: 'clamp(1.85rem, 3vw, 2.45rem)', margin: '0.6rem 0' }}>
              {isRtl ? 'كل ما تحتاج معرفته قبل البدء' : 'Tout savoir avant de créer votre faire-part'}
            </h2>
            <div className="hairline-divider" />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {faqItems.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={idx} className="faq-item" data-open={isOpen}>
                  <button
                    type="button"
                    className="faq-trigger"
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      color="#967851"
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.28s ease',
                      }}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: LUXURY_EASE }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div
                          style={{
                            padding: '0 1.4rem 1.25rem',
                            fontSize: '0.9rem',
                            color: 'var(--ink-taupe)',
                            lineHeight: 1.7,
                          }}
                        >
                          {item.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          10. LIVE TEMPLATE PREVIEW MODAL (INSIDE TITANIUM IPHONE MOCKUP!)
         ===================================================================== */}
      {modalTemplate && previewProjectForModal && (
        <div
          onClick={() => setModalTemplate(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 120,
            background: 'rgba(15, 31, 61, 0.78)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.85rem',
            padding: '1rem',
          }}
        >
          {/* Floating Glassmorphic Action Bar Above Phone */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '420px',
              padding: '0.58rem 0.9rem 0.58rem 1.15rem',
              borderRadius: '999px',
              background: 'rgba(255, 255, 255, 0.94)',
              backdropFilter: 'blur(12px)',
              border: '1px solid rgba(194, 162, 110, 0.48)',
              boxShadow: '0 16px 40px rgba(0, 0, 0, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '0.75rem',
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: '0.86rem',
                  color: 'var(--ink-charcoal)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {t(modalTemplate.nameI18n)}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--brand-gold-deep)' }}>
                {modalTemplate.tier.toUpperCase()} • {getPlanPrice(modalTemplate.tier).formatted}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0 }}>
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => openStudio(modalTemplate.slug)}
              >
                <Sparkles size={13} />
                {isRtl ? 'تخصيص' : 'Personnaliser'}
              </button>
              <button
                type="button"
                onClick={() => setModalTemplate(null)}
                aria-label="Fermer l'aperçu"
                style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '50%',
                  border: '1px solid var(--surface-champagne)',
                  background: 'var(--surface-ivory)',
                  color: 'var(--ink-charcoal)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Titanium iPhone Mockup Hosting the Live 3D Invitation */}
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.35, ease: LUXURY_EASE }}
            style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
          >
            <LuxuryPhoneMockup height="min(700px, 79vh)" maxWidth="402px">
              <InvitationRenderer
                project={previewProjectForModal}
                template={modalTemplate}
              />
            </LuxuryPhoneMockup>
          </motion.div>
        </div>
      )}
    </div>
  );
};
