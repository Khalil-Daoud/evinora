/**
 * INVITINI — Core Data-Driven Domain Contracts
 * Shared between Node.js/Express Backend and Angular Frontend
 */

export type SupportedLocale = 'fr' | 'ar' | 'en' | 'de';
export type SupportedCurrency = 'TND' | 'EUR' | 'USD' | 'CAD' | 'GBP';
export type EventCategory =
  | 'wedding'
  | 'henna_outiya'
  | 'engagement'
  | 'birthday'
  | 'baby'
  | 'religious'
  | 'corporate'
  | 'other';

export type PlanTier = 'essentiel' | 'prestige' | 'royal';

export type LocalizedText = {
  [key in SupportedLocale]?: string;
} & {
  fr: string; // Default fallback required
};

export type EnvelopeType =
  | 'classic-wax-flap'
  | 'tunisian-studded-door'
  | 'floral-gatefold'
  | 'minimal-arch-card'
  | 'velvet-pocket-ribbon'
  | 'imperial-palace-box'
  | 'oriental-mashrabiya-arch';

export type SectionType =
  | 'blessing-header'
  | 'hero-couple'
  | 'countdown'
  | 'events-timeline'
  | 'story-quote'
  | 'photo-gallery'
  | 'dress-code'
  | 'rsvp-form'
  | 'guestbook-wishes';

export interface TemplateSectionConfig {
  type: SectionType;
  enabled: boolean;
  variant: string;
}

export interface TemplateColorPalette {
  id: string;
  nameI18n: LocalizedText;
  tokens: {
    '--tpl-bg-primary': string;
    '--tpl-bg-card': string;
    '--tpl-ink-primary': string;
    '--tpl-ink-secondary': string;
    '--tpl-accent-gold': string;
    '--tpl-border-ornament': string;
  };
}

/**
 * Declarative Template Definition stored in MongoDB.
 * Adding a new template requires only inserting a new TemplateManifest document.
 */
export interface TemplateManifest {
  _id?: string;
  slug: string;
  version: number;
  nameI18n: LocalizedText;
  descriptionI18n: LocalizedText;
  category: EventCategory;
  tier: PlanTier;
  isFeatured: boolean;
  isActive: boolean;
  thumbnailUrl: string;
  supportedLanguages: SupportedLocale[];
  envelope: {
    type: EnvelopeType;
    envelopeColor: string;
    linerPatternUrl: string;
    waxSealColor: string;
    openingAnimationPreset: 'flap-3d-rise' | 'door-double-swing' | 'gatefold-reveal';
  };
  themeTokens: TemplateColorPalette['tokens'];
  colorPalettes: TemplateColorPalette[];
  typography: {
    ltr: {
      headingFont: string;
      scriptFont: string;
      bodyFont: string;
    };
    rtl: {
      headingFont: string;
      scriptFont: string;
      bodyFont: string;
    };
  };
  ornaments: {
    topHeaderSvgUrl?: string;
    dividerSvgUrl?: string;
    cornerFrameSvgUrl?: string;
  };
  defaultSectionOrder: TemplateSectionConfig[];
  defaultAudioUrl?: string;
}

export interface SubEventItem {
  id: string;
  code: string; // e.g., 'henna', 'outiya', 'wedding-reception'
  titleI18n: LocalizedText;
  dateIso: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime?: string;
  venueName: string;
  city: string;
  address: string;
  googleMapsUrl?: string;
  wazeUrl?: string;
  dressCodeI18n?: LocalizedText;
}

export interface GiftRegistryConfig {
  enabled: boolean;
  titleI18n?: LocalizedText;
  messageI18n?: LocalizedText;
  accountHolder?: string;
  bankName?: string;
  ribOrIban?: string;
  externalListUrl?: string;
}

export interface AudienceGroup {
  code: string; // e.g., 'all', 'soiree-only', 'famille-proche'
  name: string;
  allowedSubEventIds: string[]; // Filters which SubEventItems guests in this group see
}

export interface InvitationLocalizedContent {
  familyBrideLine?: string; // e.g., "Famille Ben Ali"
  familyGroomLine?: string; // e.g., "Famille Trabelsi"
  blessingQuote?: string;   // e.g., Bismillah or traditional invitation verse
  invitationIntroText: string;
  primaryTitle: string;     // e.g., "Yasmine & Mehdi"
  storyText?: string;
  rsvpDeadlineText?: string;
}

export interface InvitationProject {
  _id?: string;
  userId: string;
  templateId: string;
  templateSlug: string;
  slug: string; // Public URL: /i/:slug
  status: 'draft' | 'published' | 'expired';
  planTier: PlanTier;
  languages: SupportedLocale[];
  defaultLanguage: SupportedLocale;
  coupleOrHostNames: {
    partner1: string;
    partner2?: string;
    monogramInitials: string; // e.g., "Y & M"
  };
  blessingHeaderStyle: 'bismillah-gold' | 'traditional-tn' | 'romantic-quote' | 'none';
  contentI18n: {
    [key in SupportedLocale]?: InvitationLocalizedContent;
  };
  coverPhotoUrl?: string;
  galleryPhotoUrls: string[];
  subEvents: SubEventItem[];
  audienceGroups: AudienceGroup[];
  designOverrides: {
    selectedPaletteId?: string;
    customThemeTokens?: Partial<TemplateColorPalette['tokens']>;
    envelopeType?: EnvelopeType;
    envelopeColor?: string;
    waxSealColor?: string;
    headingScalePercent?: number; // 90 to 125
    audioUrl?: string;
    audioEnabled: boolean;
    sectionOrder?: TemplateSectionConfig[];
  };
  rsvpConfig: {
    enabled: boolean;
    allowPlusOnes: boolean;
    defaultMaxPlusOnes: number;
    askChildrenCount: boolean;
    askDietaryOrNotes: boolean;
    requireGuestToken: boolean;
  };
  giftRegistry?: GiftRegistryConfig;
  stats: {
    views: number;
    uniqueOpens: number;
    confirmedAdults: number;
    confirmedChildren: number;
    declinedCount: number;
  };
  publishedAt?: string;
  expiresAt?: string;
}
