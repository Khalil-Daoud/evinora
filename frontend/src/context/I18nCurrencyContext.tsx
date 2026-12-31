import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SupportedLocale,
  SupportedCurrency,
  LocalizedText,
  PlanTier,
} from '../../../shared/models/invitation.models';

interface I18nCurrencyContextValue {
  locale: SupportedLocale;
  currency: SupportedCurrency;
  isRtl: boolean;
  setLocale: (l: SupportedLocale) => void;
  setCurrency: (c: SupportedCurrency) => void;
  t: (obj: LocalizedText | undefined, overrideLocale?: SupportedLocale) => string;
  getPlanPrice: (tier: PlanTier) => { amount: number; formatted: string };
  ui: (key: string) => string;
}

const priceMatrix: Record<
  PlanTier,
  Record<SupportedCurrency, { amount: number; formatted: string }>
> = {
  essentiel: {
    TND: { amount: 49, formatted: '49 TND' },
    EUR: { amount: 19, formatted: '19 €' },
    USD: { amount: 19, formatted: '$19' },
    CAD: { amount: 25, formatted: '25 $CA' },
    GBP: { amount: 16, formatted: '£16' },
  },
  prestige: {
    TND: { amount: 89, formatted: '89 TND' },
    EUR: { amount: 35, formatted: '35 €' },
    USD: { amount: 39, formatted: '$39' },
    CAD: { amount: 49, formatted: '49 $CA' },
    GBP: { amount: 29, formatted: '£29' },
  },
  royal: {
    TND: { amount: 139, formatted: '139 TND' },
    EUR: { amount: 55, formatted: '55 €' },
    USD: { amount: 59, formatted: '$59' },
    CAD: { amount: 75, formatted: '75 $CA' },
    GBP: { amount: 45, formatted: '£45' },
  },
};

const uiDict: Record<string, Record<SupportedLocale, string>> = {
  nav_templates: { fr: 'Collection', ar: 'التصاميم', en: 'Templates', de: 'Vorlagen' },
  nav_studio: { fr: 'Studio Hybride', ar: 'استوديو التصميم', en: 'Creative Studio', de: 'Studio' },
  nav_demo_invite: { fr: 'Démo Invitation', ar: 'عرض الدعوة', en: 'Live Invitation', de: 'Live-Demo' },
  nav_dashboard: { fr: 'Espace Mariés', ar: 'لوحة العروسين', en: 'Host Dashboard', de: 'Dashboard' },
  nav_admin: { fr: 'Admin Modèles', ar: 'إدارة القوالب', en: 'Template Admin', de: 'Admin' },
  hero_badge: {
    fr: 'Haute-Couture Digitale • Tunisie & International',
    ar: 'دعوات رقمية فاخرة • تونس والعالم',
    en: 'Bespoke Digital Stationery • Tunisia & Worldwide',
    de: 'Digitale Luxus-Einladungen',
  },
  hero_title: {
    fr: 'L’art d’annoncer vos plus beaux instants.',
    ar: 'فن الإعلان عن أجمل لحظات العمر.',
    en: 'The art of announcing your most cherished moments.',
    de: 'Die Kunst, Ihre schönsten Momente anzukündigen.',
  },
  hero_subtitle: {
    fr: 'Enveloppe scellée à la cire ou porte cloutée de Sidi Bou Saïd, musique à l’ouverture, gestion multi-événements (Henné, Outiya, Mariage) et suivi RSVP intelligent sur WhatsApp.',
    ar: 'ظرف مختوم بالشمع أو باب سيدي بوسعيد العتيق، موسيقى عند الفتح، إدارة متعددة السهرات (الحنة، الوطية، الزفاف) ومتابعة الحضور عبر واتساب.',
    en: 'Wax-sealed envelope or Sidi Bou Said heritage door unboxing with music, multi-ceremony visibility (Henna, Outiya, Wedding), and smart WhatsApp RSVP tracking.',
    de: 'Wachsversiegelter Umschlag mit Musik, Multi-Event-Management und WhatsApp-RSVP.',
  },
  cta_explore: {
    fr: 'Explorer la Collection',
    ar: 'استكشف التصاميم',
    en: 'Explore Collection',
    de: 'Kollektion entdecken',
  },
  cta_try_studio: {
    fr: 'Personnaliser gratuitement (3 min)',
    ar: 'صمّم دعوتك مجاناً في 3 دقائق',
    en: 'Customize for Free (3 min)',
    de: 'Jetzt kostenlos gestalten',
  },
};

const I18nCurrencyContext = createContext<I18nCurrencyContextValue | null>(null);

export const I18nCurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocale] = useState<SupportedLocale>('fr');
  const [currency, setCurrency] = useState<SupportedCurrency>('TND');
  const isRtl = locale === 'ar';

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }, [locale, isRtl]);

  const t = (obj: LocalizedText | undefined, overrideLocale?: SupportedLocale): string => {
    if (!obj) return '';
    const lang = overrideLocale || locale;
    return obj[lang] || obj.fr || '';
  };

  const getPlanPrice = (tier: PlanTier) => {
    return priceMatrix[tier][currency] || priceMatrix[tier].TND;
  };

  const ui = (key: string): string => {
    return uiDict[key]?.[locale] || uiDict[key]?.fr || key;
  };

  return (
    <I18nCurrencyContext.Provider
      value={{ locale, currency, isRtl, setLocale, setCurrency, t, getPlanPrice, ui }}
    >
      {children}
    </I18nCurrencyContext.Provider>
  );
};

export const useI18nCurrency = (): I18nCurrencyContextValue => {
  const ctx = useContext(I18nCurrencyContext);
  if (!ctx) throw new Error('useI18nCurrency must be used within I18nCurrencyProvider');
  return ctx;
};
