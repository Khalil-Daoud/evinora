import {
  InvitationProject,
  TemplateManifest,
} from '../../../shared/models/invitation.models';

/**
 * Returns a tailored demo/starter InvitationProject matching the selected template's category
 * (so Birthday templates show a real Birthday Gala, Engagement shows Engagement, etc.
 * instead of always showing the "Yasmine & Mehdi" wedding demo).
 */
export function buildProjectForTemplateCategory(
  baseProject: InvitationProject,
  template: TemplateManifest,
  selectedPaletteId?: string
): InvitationProject {
  const paletteId = selectedPaletteId || template.colorPalettes?.[0]?.id;

  const baseOverrides = {
    ...baseProject.designOverrides,
    selectedPaletteId: paletteId,
    envelopeType: template.envelope.type,
    envelopeColor: template.envelope.envelopeColor,
    waxSealColor: template.envelope.waxSealColor,
    audioUrl: template.defaultAudioUrl || baseProject.designOverrides.audioUrl,
  };

  // 1. BIRTHDAY & GALA
  if (template.category === 'birthday') {
    return {
      ...baseProject,
      templateSlug: template.slug,
      templateId: template._id || template.slug,
      blessingHeaderStyle: 'none',
      coupleOrHostNames: {
        partner1: 'Lina',
        partner2: '30 Ans',
        monogramInitials: 'L · 30',
      },
      coverPhotoUrl:
        'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=1000&q=80',
      contentI18n: {
        fr: {
          familyBrideLine: 'SOIRÉE PRIVÉE',
          familyGroomLine: 'ÉDITION PRESTIGE',
          blessingQuote: '',
          invitationIntroText:
            'Vous êtes chaleureusement invité(e) à célébrer une soirée inoubliable à l’occasion des 30 ans de',
          primaryTitle: 'Lina Ben Salah',
          storyText:
            'Une nuit sous les étoiles entre musique live, champagne et amis précieux. Votre présence rendra cette soirée magique.',
          rsvpDeadlineText: 'Merci de confirmer votre présence avant le 10 Octobre 2027.',
        },
        ar: {
          familyBrideLine: 'سهرة خاصة',
          familyGroomLine: 'حفل عيد ميلاد',
          blessingQuote: '',
          invitationIntroText: 'يسعدنا دعوتكم لمشاركتنا فرحة عيد الميلاد الثلاثين في سهرة استثنائية لـ',
          primaryTitle: 'لينا بن صالح',
          storyText: 'ليلة ساحرة مع الأصدقاء والأحبة على أنغام الموسيقى الحية.',
          rsvpDeadlineText: 'الرجاء تأكيد الحضور قبل 10 أكتوبر 2027.',
        },
        en: {
          familyBrideLine: 'PRIVATE GALA',
          familyGroomLine: 'MILESTONE EDITION',
          blessingQuote: '',
          invitationIntroText: 'You are warmly invited to an unforgettable evening celebrating the 30th birthday of',
          primaryTitle: 'Lina Ben Salah',
          storyText: 'An evening of live jazz, cocktails, and cherished friends under the stars.',
          rsvpDeadlineText: 'Kindly RSVP by October 10, 2027.',
        },
      },
      subEvents: [
        {
          id: 'evt-birthday-gala',
          code: 'birthday-gala',
          titleI18n: {
            fr: 'Cocktail & Soirée d’Anniversaire',
            ar: 'حفل الكوكتيل وعشاء عيد الميلاد',
            en: 'Birthday Cocktail & Gala Dinner',
          },
          dateIso: '2027-10-24',
          startTime: '20:30',
          endTime: '02:00',
          venueName: 'The Rooftop — Les Berges du Lac',
          city: 'Tunis',
          address: 'Avenue Principale, Les Berges du Lac 2, Tunis',
          googleMapsUrl: 'https://maps.google.com/?q=Les+Berges+du+Lac+Tunis',
          wazeUrl: 'https://waze.com/ul?q=Les%20Berges%20du%20Lac%20Tunis&navigate=yes',
          dressCodeI18n: {
            fr: 'Chic & Touche Dorée (Black & Gold)',
            ar: 'أناقة مسائية بالأسود والذهبي',
            en: 'Cocktail Chic & Touch of Gold',
          },
        },
      ],
      audienceGroups: [
        {
          code: 'all',
          name: 'Invités Soirée d’Anniversaire',
          allowedSubEventIds: ['evt-birthday-gala'],
        },
      ],
      giftRegistry: {
        enabled: false,
      },
      designOverrides: baseOverrides,
    };
  }

  // 2. ENGAGEMENT (FIANÇAILLES)
  if (template.category === 'engagement') {
    return {
      ...baseProject,
      templateSlug: template.slug,
      templateId: template._id || template.slug,
      blessingHeaderStyle: 'bismillah-gold',
      coupleOrHostNames: {
        partner1: 'Nour',
        partner2: 'Aziz',
        monogramInitials: 'N & A',
      },
      coverPhotoUrl:
        'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=1000&q=80',
      contentI18n: {
        fr: {
          familyBrideLine: 'Famille Gharbi',
          familyGroomLine: 'Famille Bouzid',
          blessingQuote:
            '« Le bonheur est plus beau lorsqu’il est partagé avec ceux que l’on aime. »',
          invitationIntroText:
            'Ont la joie de vous convier à la réception célébrant les fiançailles de leurs enfants',
          primaryTitle: 'Nour & Aziz',
          storyText:
            'Un premier grand chapitre de notre histoire, entourés de nos familles et amis les plus proches.',
          rsvpDeadlineText: 'Merci de confirmer votre présence avant le 1er Juin 2027.',
        },
        ar: {
          familyBrideLine: 'عائلة الغربي',
          familyGroomLine: 'عائلة بوزيد',
          blessingQuote: '﴿ وَأَلَّفَ بَيْنَ قُلُوبِهِمْ ﴾',
          invitationIntroText: 'يتشرفون بدعوتكم لحضور حفل خطوبة ابنيهما',
          primaryTitle: 'نور و عزيز',
          storyText: 'بداية أجمل فصول حياتنا، وتكتمل فرحتنا بحضوركم.',
          rsvpDeadlineText: 'الرجاء تأكيد الحضور قبل 1 جوان 2027.',
        },
        en: {
          familyBrideLine: 'The Gharbi Family',
          familyGroomLine: 'The Bouzid Family',
          blessingQuote: '“Joy is sweeter when shared with those we love.”',
          invitationIntroText: 'Request the pleasure of your company at the engagement celebration of',
          primaryTitle: 'Nour & Aziz',
          storyText: 'Celebrating the beginning of our forever with our closest family and friends.',
          rsvpDeadlineText: 'Kindly RSVP before June 1, 2027.',
        },
      },
      subEvents: [
        {
          id: 'evt-engagement-ceremony',
          code: 'engagement',
          titleI18n: {
            fr: 'Réception de Fiançailles',
            ar: 'حفل الخطوبة والاستقبال',
            en: 'Engagement Garden Reception',
          },
          dateIso: '2027-06-19',
          startTime: '19:00',
          endTime: '23:30',
          venueName: 'Les Jardins de Carthage',
          city: 'Carthage, Tunis',
          address: 'Route de la Marsa, Carthage',
          googleMapsUrl: 'https://maps.google.com/?q=Carthage+Tunisia',
          wazeUrl: 'https://waze.com/ul?q=Carthage%20Tunisia&navigate=yes',
          dressCodeI18n: {
            fr: 'Élégance Pastel & Sauge',
            ar: 'أناقة ناعمة بألوان الباستيل',
            en: 'Garden Chic & Pastel Tones',
          },
        },
      ],
      audienceGroups: [
        {
          code: 'all',
          name: 'Invités Fiançailles',
          allowedSubEventIds: ['evt-engagement-ceremony'],
        },
      ],
      giftRegistry: {
        enabled: false,
      },
      designOverrides: baseOverrides,
    };
  }

  // 3. BABY SHOWER / NAISSANCE / THOUR
  if (template.category === 'baby') {
    return {
      ...baseProject,
      templateSlug: template.slug,
      templateId: template._id || template.slug,
      blessingHeaderStyle: 'none',
      coupleOrHostNames: {
        partner1: 'Bébé Adam',
        partner2: '',
        monogramInitials: 'B · A',
      },
      coverPhotoUrl:
        'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=1000&q=80',
      contentI18n: {
        fr: {
          familyBrideLine: 'BIENVENUE AU MONDE',
          familyGroomLine: 'BABY SHOWER & NAISSANCE',
          blessingQuote: '',
          invitationIntroText:
            'Amira & Youssef ont le bonheur de vous inviter à célébrer l’arrivée de leur petit ange',
          primaryTitle: 'Bienvenue Adam',
          storyText:
            'Un goûter doux et fleuri entouré de nos proches pour accueillir notre nouveau bonheur.',
          rsvpDeadlineText: 'Merci de confirmer votre présence avant le 5 Mai 2027.',
        },
        ar: {
          familyBrideLine: 'مرحباً بمولودنا الجديد',
          familyGroomLine: 'حفل السبوع والولادة',
          blessingQuote: '',
          invitationIntroText: 'يسعد أميرة ويوسف بدعوتكم لمشاركتهم فرحة قدوم مولودهما',
          primaryTitle: 'أهلاً آدم',
          storyText: 'لقاء دافئ مع العائلة والأصدقاء للاحتفال بمولودنا الصغير.',
          rsvpDeadlineText: 'الرجاء تأكيد الحضور قبل 5 ماي 2027.',
        },
        en: {
          familyBrideLine: 'WELCOME LITTLE ONE',
          familyGroomLine: 'BABY SHOWER',
          blessingQuote: '',
          invitationIntroText: 'Amira & Youssef joyfully invite you to celebrate the arrival of',
          primaryTitle: 'Baby Adam',
          storyText: 'A sweet afternoon gathering with family and close friends.',
          rsvpDeadlineText: 'Kindly RSVP by May 5, 2027.',
        },
      },
      subEvents: [
        {
          id: 'evt-baby-shower',
          code: 'baby-shower',
          titleI18n: {
            fr: 'Goûter de Naissance & Baby Shower',
            ar: 'حفل استقبال المولود الجديد',
            en: 'Baby Shower & Afternoon Tea',
          },
          dateIso: '2027-05-16',
          startTime: '16:00',
          endTime: '20:00',
          venueName: 'Salon Les Jasmins — La Marsa',
          city: 'La Marsa, Tunis',
          address: 'Avenue Habib Bourguiba, La Marsa',
          googleMapsUrl: 'https://maps.google.com/?q=La+Marsa+Tunisia',
          wazeUrl: 'https://waze.com/ul?q=La%20Marsa%20Tunisia&navigate=yes',
          dressCodeI18n: {
            fr: 'Blanc, Bleu Pastel ou Crème',
            ar: 'أبيض، أزرق فاتح أو كريمي',
            en: 'White, Pastel Blue or Cream',
          },
        },
      ],
      audienceGroups: [
        {
          code: 'all',
          name: 'Invités Baby Shower',
          allowedSubEventIds: ['evt-baby-shower'],
        },
      ],
      giftRegistry: {
        enabled: false,
      },
      designOverrides: baseOverrides,
    };
  }

  // 4. WEDDING / HENNA & OUTIYA (Default flagship project with updated template overrides)
  return {
    ...baseProject,
    templateSlug: template.slug,
    templateId: template._id || template.slug,
    designOverrides: baseOverrides,
  };
}
