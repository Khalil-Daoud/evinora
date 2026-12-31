import { TemplateColorPalette } from '../../../shared/models/invitation.models';

export interface CouturePalettePreset extends TemplateColorPalette {
  envelopeColor: string;
  waxSealColor: string;
  swatchPrimary: string;
  swatchAccent: string;
  isDark?: boolean;
}

/**
 * Universal Haute-Couture Color Palettes usable with ANY template & ANY 3D envelope model.
 * Saved directly into `project.designOverrides.customThemeTokens` so they persist in MongoDB
 * and render identically on public guest links `/i/:slug`.
 */
export const COUTURE_PALETTES: CouturePalettePreset[] = [
  {
    id: 'couture-ivoire-or',
    nameI18n: { fr: 'Ivoire Coton & Or', ar: 'عاجي وذهبي', en: 'Cotton Ivory & Gold' },
    swatchPrimary: '#FAF8F4',
    swatchAccent: '#C2A26E',
    envelopeColor: '#F5EFE4',
    waxSealColor: '#A88246',
    tokens: {
      '--tpl-bg-primary': '#FAF8F4',
      '--tpl-bg-card': '#FFFFFF',
      '--tpl-ink-primary': '#14284B',
      '--tpl-ink-secondary': '#5A687E',
      '--tpl-accent-gold': '#C2A26E',
      '--tpl-border-ornament': '#E2D6C3',
    },
  },
  {
    id: 'couture-bleu-royal',
    nameI18n: { fr: 'Bleu Royal Sidi Bou', ar: 'أزرق ملكي سيدي بوسعيد', en: 'Royal Sidi Bou Blue' },
    swatchPrimary: '#14284B',
    swatchAccent: '#C9A66B',
    envelopeColor: '#14284B',
    waxSealColor: '#C9A66B',
    tokens: {
      '--tpl-bg-primary': '#F3F7FC',
      '--tpl-bg-card': '#FFFFFF',
      '--tpl-ink-primary': '#0F1F3D',
      '--tpl-ink-secondary': '#4A5D7A',
      '--tpl-accent-gold': '#C9A66B',
      '--tpl-border-ornament': '#C8D6E8',
    },
  },
  {
    id: 'couture-emeraude-royal',
    nameI18n: { fr: 'Émeraude Velours & Or', ar: 'زمردي مخملي وذهبي', en: 'Royal Emerald & Gold' },
    swatchPrimary: '#133026',
    swatchAccent: '#D4AF37',
    envelopeColor: '#1B3A2B',
    waxSealColor: '#D4AF37',
    isDark: true,
    tokens: {
      '--tpl-bg-primary': '#0F241D',
      '--tpl-bg-card': '#163329',
      '--tpl-ink-primary': '#F7F1E3',
      '--tpl-ink-secondary': '#C9C0B1',
      '--tpl-accent-gold': '#D4AF37',
      '--tpl-border-ornament': '#2C5444',
    },
  },
  {
    id: 'couture-rose-poudre',
    nameI18n: { fr: 'Rose Poudré & Champagne', ar: 'وردي بودري وشمبانيا', en: 'Blush Rose & Champagne' },
    swatchPrimary: '#F7E2E6',
    swatchAccent: '#B57482',
    envelopeColor: '#E8CFD4',
    waxSealColor: '#A65D6A',
    tokens: {
      '--tpl-bg-primary': '#FCF5F6',
      '--tpl-bg-card': '#FFFFFF',
      '--tpl-ink-primary': '#4A232D',
      '--tpl-ink-secondary': '#7D5660',
      '--tpl-accent-gold': '#C48B96',
      '--tpl-border-ornament': '#EED6DA',
    },
  },
  {
    id: 'couture-bordeaux-velours',
    nameI18n: { fr: 'Bordeaux Impérial & Or', ar: 'عنابي ملكي وذهبي', en: 'Imperial Burgundy & Gold' },
    swatchPrimary: '#4D141E',
    swatchAccent: '#D8B272',
    envelopeColor: '#5A1822',
    waxSealColor: '#C99D5B',
    isDark: true,
    tokens: {
      '--tpl-bg-primary': '#260C11',
      '--tpl-bg-card': '#36131A',
      '--tpl-ink-primary': '#FAF2EC',
      '--tpl-ink-secondary': '#D4BDB8',
      '--tpl-accent-gold': '#D8B272',
      '--tpl-border-ornament': '#5A242E',
    },
  },
  {
    id: 'couture-nuit-etoilee',
    nameI18n: { fr: 'Nuit Étoilée & Or Pur', ar: 'ليلة مرصعة بالنجوم', en: 'Starry Midnight & Gold' },
    swatchPrimary: '#0E1A33',
    swatchAccent: '#DFB974',
    envelopeColor: '#0F1F3D',
    waxSealColor: '#D4AF37',
    isDark: true,
    tokens: {
      '--tpl-bg-primary': '#0B1324',
      '--tpl-bg-card': '#121E36',
      '--tpl-ink-primary': '#F6F2EA',
      '--tpl-ink-secondary': '#B8C3D6',
      '--tpl-accent-gold': '#DFB974',
      '--tpl-border-ornament': '#26395E',
    },
  },
  {
    id: 'couture-sauge-botanique',
    nameI18n: { fr: 'Sauge Botanique & Lin', ar: 'أخضر مريمي وكتان', en: 'Botanical Sage & Linen' },
    swatchPrimary: '#DCE5D7',
    swatchAccent: '#6B8263',
    envelopeColor: '#3A4D39',
    waxSealColor: '#9A7B48',
    tokens: {
      '--tpl-bg-primary': '#F5F7F3',
      '--tpl-bg-card': '#FFFFFF',
      '--tpl-ink-primary': '#233326',
      '--tpl-ink-secondary': '#5A6B5D',
      '--tpl-accent-gold': '#8FA382',
      '--tpl-border-ornament': '#D6DFD1',
    },
  },
  {
    id: 'couture-terracotta-sable',
    nameI18n: { fr: 'Terracotta & Sable Doré', ar: 'تيراكوتا ورمل ذهبي', en: 'Terracotta & Golden Sand' },
    swatchPrimary: '#EBD3C5',
    swatchAccent: '#B86442',
    envelopeColor: '#9E4F37',
    waxSealColor: '#C2A26E',
    tokens: {
      '--tpl-bg-primary': '#FAF3EC',
      '--tpl-bg-card': '#FFFFFF',
      '--tpl-ink-primary': '#4A261B',
      '--tpl-ink-secondary': '#7D5649',
      '--tpl-accent-gold': '#C27654',
      '--tpl-border-ornament': '#E8D4C4',
    },
  },
  {
    id: 'couture-obsidienne-or',
    nameI18n: { fr: 'Noir Obsidienne & Or', ar: 'أسود فاخر وذهبي', en: 'Obsidian Black & Gold' },
    swatchPrimary: '#1A1816',
    swatchAccent: '#D4AF37',
    envelopeColor: '#1E1B18',
    waxSealColor: '#D4AF37',
    isDark: true,
    tokens: {
      '--tpl-bg-primary': '#121110',
      '--tpl-bg-card': '#1C1A18',
      '--tpl-ink-primary': '#F8F4EC',
      '--tpl-ink-secondary': '#C4BCB0',
      '--tpl-accent-gold': '#D4AF37',
      '--tpl-border-ornament': '#38322B',
    },
  },
  {
    id: 'couture-lavande-perle',
    nameI18n: { fr: 'Lavande Perle & Or Doux', ar: 'لافندر لؤلؤي وذهبي', en: 'Pearl Lavender & Soft Gold' },
    swatchPrimary: '#EAE3F5',
    swatchAccent: '#8C74B3',
    envelopeColor: '#5C4D7D',
    waxSealColor: '#C2A26E',
    tokens: {
      '--tpl-bg-primary': '#F7F5FA',
      '--tpl-bg-card': '#FFFFFF',
      '--tpl-ink-primary': '#2A223B',
      '--tpl-ink-secondary': '#655C7A',
      '--tpl-accent-gold': '#9B86BD',
      '--tpl-border-ornament': '#DED6EB',
    },
  },
];
