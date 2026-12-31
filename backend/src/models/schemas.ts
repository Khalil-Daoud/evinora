import mongoose, { Schema, Document } from 'mongoose';
import {
  TemplateManifest,
  InvitationProject,
} from '../../../shared/models/invitation.models';

// 1. Template Schema (Data-Driven Manifest)
const TemplateSchema = new Schema<TemplateManifest>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    version: { type: Number, default: 1 },
    nameI18n: { type: Schema.Types.Mixed, required: true },
    descriptionI18n: { type: Schema.Types.Mixed, required: true },
    category: { type: String, required: true, index: true },
    tier: { type: String, required: true, default: 'prestige' },
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    thumbnailUrl: { type: String, required: true },
    supportedLanguages: [{ type: String }],
    envelope: { type: Schema.Types.Mixed, required: true },
    themeTokens: { type: Schema.Types.Mixed, required: true },
    colorPalettes: [{ type: Schema.Types.Mixed }],
    typography: { type: Schema.Types.Mixed, required: true },
    ornaments: { type: Schema.Types.Mixed, default: {} },
    defaultSectionOrder: [{ type: Schema.Types.Mixed }],
    defaultAudioUrl: { type: String },
  },
  { timestamps: true }
);

export const TemplateModel = mongoose.model<TemplateManifest>('Template', TemplateSchema);

// 2. Invitation Project Schema
const InvitationProjectSchema = new Schema<InvitationProject>(
  {
    userId: { type: String, required: true, index: true },
    templateId: { type: String, required: true },
    templateSlug: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    status: {
      type: String,
      enum: ['draft', 'published', 'expired'],
      default: 'draft',
    },
    planTier: {
      type: String,
      enum: ['essentiel', 'prestige', 'royal'],
      default: 'prestige',
    },
    languages: [{ type: String }],
    defaultLanguage: { type: String, default: 'fr' },
    coupleOrHostNames: {
      partner1: { type: String, required: true },
      partner2: { type: String },
      monogramInitials: { type: String, required: true },
    },
    blessingHeaderStyle: {
      type: String,
      default: 'bismillah-gold',
    },
    contentI18n: { type: Schema.Types.Mixed, required: true },
    coverPhotoUrl: { type: String },
    galleryPhotoUrls: [{ type: String }],
    subEvents: [{ type: Schema.Types.Mixed }],
    audienceGroups: [{ type: Schema.Types.Mixed }],
    designOverrides: { type: Schema.Types.Mixed, default: {} },
    rsvpConfig: {
      enabled: { type: Boolean, default: true },
      allowPlusOnes: { type: Boolean, default: true },
      defaultMaxPlusOnes: { type: Number, default: 2 },
      askChildrenCount: { type: Boolean, default: true },
      askDietaryOrNotes: { type: Boolean, default: true },
      requireGuestToken: { type: Boolean, default: false },
    },
    giftRegistry: { type: Schema.Types.Mixed },
    stats: {
      views: { type: Number, default: 0 },
      uniqueOpens: { type: Number, default: 0 },
      confirmedAdults: { type: Number, default: 0 },
      confirmedChildren: { type: Number, default: 0 },
      declinedCount: { type: Number, default: 0 },
    },
    publishedAt: { type: String },
    expiresAt: { type: String },
  },
  { timestamps: true }
);

export const InvitationProjectModel = mongoose.model<InvitationProject>(
  'InvitationProject',
  InvitationProjectSchema
);

// 3. Guest Schema
export interface GuestRecord {
  _id?: string;
  projectId: string;
  fullName: string;
  phone?: string;
  audienceGroupCode: string;
  uniqueToken: string;
  maxAllowedPlusOnes: number;
  rsvpStatus: 'pending' | 'opened' | 'confirmed' | 'declined';
  confirmedAdults: number;
  confirmedChildren: number;
  attendingSubEventIds: string[];
  qrCodeToken: string;
  checkedIn: boolean;
  checkedInAt?: string;
}

const GuestSchema = new Schema<GuestRecord>(
  {
    projectId: { type: String, required: true, index: true },
    fullName: { type: String, required: true },
    phone: { type: String },
    audienceGroupCode: { type: String, default: 'all' },
    uniqueToken: { type: String, required: true, unique: true, index: true },
    maxAllowedPlusOnes: { type: Number, default: 2 },
    rsvpStatus: {
      type: String,
      enum: ['pending', 'opened', 'confirmed', 'declined'],
      default: 'pending',
    },
    confirmedAdults: { type: Number, default: 0 },
    confirmedChildren: { type: Number, default: 0 },
    attendingSubEventIds: [{ type: String }],
    qrCodeToken: { type: String, required: true },
    checkedIn: { type: Boolean, default: false },
    checkedInAt: { type: String },
  },
  { timestamps: true }
);

export const GuestModel = mongoose.model<GuestRecord>('Guest', GuestSchema);

// 4. RSVP Response & Guestbook Wish Schema
export interface RsvpResponseRecord {
  _id?: string;
  projectId: string;
  guestId?: string;
  guestToken?: string;
  guestName: string;
  guestPhone?: string;
  audienceGroupCode: string;
  status: 'confirmed' | 'declined';
  adultsCount: number;
  childrenCount: number;
  attendingSubEventIds: string[];
  dietaryNotes?: string;
  message?: string;
  submittedAt: string;
}

const RsvpResponseSchema = new Schema<RsvpResponseRecord>(
  {
    projectId: { type: String, required: true, index: true },
    guestId: { type: String },
    guestToken: { type: String },
    guestName: { type: String, required: true },
    guestPhone: { type: String },
    audienceGroupCode: { type: String, default: 'all' },
    status: { type: String, enum: ['confirmed', 'declined'], required: true },
    adultsCount: { type: Number, default: 1 },
    childrenCount: { type: Number, default: 0 },
    attendingSubEventIds: [{ type: String }],
    dietaryNotes: { type: String },
    message: { type: String },
    submittedAt: { type: String, default: () => new Date().toISOString() },
  },
  { timestamps: true }
);

export const RsvpResponseModel = mongoose.model<RsvpResponseRecord>(
  'RsvpResponse',
  RsvpResponseSchema
);

// 5. Order & Promo Code Schema
export interface OrderRecord {
  _id?: string;
  projectId: string;
  userId: string;
  planTier: 'essentiel' | 'prestige' | 'royal';
  addOns: string[];
  amount: number;
  currency: 'TND' | 'EUR' | 'USD' | 'CAD';
  gateway: 'konnect' | 'stripe' | 'promo_code';
  promoCodeUsed?: string;
  gatewayPaymentId: string;
  status: 'pending' | 'paid' | 'failed';
  paidAt?: string;
}

const OrderSchema = new Schema<OrderRecord>(
  {
    projectId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    planTier: { type: String, required: true },
    addOns: [{ type: String }],
    amount: { type: Number, required: true },
    currency: { type: String, required: true },
    gateway: { type: String, required: true },
    promoCodeUsed: { type: String },
    gatewayPaymentId: { type: String, required: true },
    status: { type: String, default: 'pending' },
    paidAt: { type: String },
  },
  { timestamps: true }
);

export const OrderModel = mongoose.model<OrderRecord>('Order', OrderSchema);

// 6. User Account Schema
export interface UserRecord {
  _id?: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  createdAt?: string;
}

const UserSchema = new Schema<UserRecord>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<UserRecord>('User', UserSchema);
