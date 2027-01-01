import mongoose from 'mongoose';
import {
  TemplateManifest,
  InvitationProject,
} from '../../../shared/models/invitation.models';
import {
  TemplateModel,
  InvitationProjectModel,
  GuestModel,
  RsvpResponseModel,
  OrderModel,
  UserModel,
  GuestRecord,
  RsvpResponseRecord,
  OrderRecord,
  UserRecord,
} from '../models/schemas';
import {
  SEED_TEMPLATES,
  SEED_DEMO_PROJECT,
  SEED_GUESTS,
  SEED_RSVPS,
} from '../seed/seedData';

/**
 * Hybrid Data Repository:
 * Automatically uses MongoDB when connected, or seamlessly falls back to an
 * in-memory store seeded with our luxury templates & flagship demo project
 * so development & testing never block if MongoDB service is stopped.
 */
class DataRepository {
  public isMongoConnected = false;
  public lastMongoError: string | null = null;

  private memTemplates: TemplateManifest[] = structuredClone(SEED_TEMPLATES);
  private memProjects: InvitationProject[] = [structuredClone(SEED_DEMO_PROJECT)];
  private memGuests: GuestRecord[] = structuredClone(SEED_GUESTS);
  private memRsvps: RsvpResponseRecord[] = structuredClone(SEED_RSVPS);
  private memOrders: OrderRecord[] = [];
  private memUsers: UserRecord[] = [];

  private retryTimer: ReturnType<typeof setTimeout> | null = null;
  private retryCount = 0;

  async init(mongoUri?: string): Promise<void> {
    if (mongoUri) {
      try {
        await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 12000 });
        this.isMongoConnected = true;
        this.lastMongoError = null;
        this.retryCount = 0;
        if (this.retryTimer) {
          clearTimeout(this.retryTimer);
          this.retryTimer = null;
        }
        console.log('[EVINORA DB] Connected to MongoDB Atlas!');
        try {
          await this.seedMongoIfNeeded();
        } catch (seedErr: any) {
          console.warn('[EVINORA DB] Non-fatal seed warning:', seedErr?.message || seedErr);
        }
        return;
      } catch (err: any) {
        this.lastMongoError = err?.message || 'Unknown MongoDB connection error';
        console.warn(
          '[EVINORA DB] MongoDB not reachable — error:',
          this.lastMongoError
        );
        // Auto-retry in background in case Atlas IP whitelist or cluster is still waking up
        if (this.retryCount < 10 && !this.retryTimer) {
          this.retryCount += 1;
          this.retryTimer = setTimeout(() => {
            this.retryTimer = null;
            this.init(mongoUri);
          }, 25000);
        }
      }
    }
    this.isMongoConnected = false;
  }

  private async seedMongoIfNeeded(): Promise<void> {
    const existingSlugs = new Set(
      (await TemplateModel.find({}, { slug: 1 }).lean()).map((d) => d.slug)
    );
    const missingTemplates = SEED_TEMPLATES.filter((t) => !existingSlugs.has(t.slug));
    if (missingTemplates.length > 0) {
      await TemplateModel.insertMany(missingTemplates.map(({ _id, ...rest }) => rest));
      console.log(`[EVINORA DB] Seeded ${missingTemplates.length} new templates into MongoDB.`);
    }
    const projCount = await InvitationProjectModel.countDocuments();
    if (projCount === 0) {
      const { _id, ...projRest } = SEED_DEMO_PROJECT;
      const createdProj = await InvitationProjectModel.create(projRest);
      const projId = String(createdProj._id);
      await GuestModel.insertMany(
        SEED_GUESTS.map(({ _id: gId, ...g }) => ({ ...g, projectId: projId }))
      );
      await RsvpResponseModel.insertMany(
        SEED_RSVPS.map(({ _id: rId, ...r }) => ({ ...r, projectId: projId }))
      );
      console.log('[EVINORA DB] Seeded MongoDB with initial demo project.');
    }
  }

  // --- TEMPLATES ---
  async getTemplates(filters?: {
    category?: string;
    tier?: string;
    lang?: string;
  }): Promise<TemplateManifest[]> {
    let list: TemplateManifest[];
    if (this.isMongoConnected) {
      const q: Record<string, unknown> = { isActive: true };
      if (filters?.category && filters.category !== 'all') q.category = filters.category;
      if (filters?.tier && filters.tier !== 'all') q.tier = filters.tier;
      if (filters?.lang && filters.lang !== 'all') q.supportedLanguages = filters.lang;
      list = await TemplateModel.find(q).lean();
    } else {
      list = this.memTemplates.filter((t) => {
        if (!t.isActive) return false;
        if (filters?.category && filters.category !== 'all' && t.category !== filters.category)
          return false;
        if (filters?.tier && filters.tier !== 'all' && t.tier !== filters.tier) return false;
        if (
          filters?.lang &&
          filters.lang !== 'all' &&
          !t.supportedLanguages.includes(filters.lang as any)
        )
          return false;
        return true;
      });
    }
    return list;
  }

  async getTemplateBySlug(slug: string): Promise<TemplateManifest | null> {
    if (this.isMongoConnected) {
      return TemplateModel.findOne({ slug }).lean();
    }
    return this.memTemplates.find((t) => t.slug === slug) || null;
  }

  async upsertTemplate(manifest: TemplateManifest): Promise<TemplateManifest> {
    if (this.isMongoConnected) {
      const updated = await TemplateModel.findOneAndUpdate(
        { slug: manifest.slug },
        manifest,
        { upsert: true, new: true }
      ).lean();
      return updated!;
    }
    const idx = this.memTemplates.findIndex((t) => t.slug === manifest.slug);
    if (idx >= 0) {
      this.memTemplates[idx] = { ...this.memTemplates[idx], ...manifest };
      return this.memTemplates[idx];
    }
    const created = {
      ...manifest,
      _id: manifest._id || 'tpl-' + Date.now(),
    };
    this.memTemplates.push(created);
    return created;
  }

  // --- USERS & AUTH ---
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const clean = email.trim().toLowerCase();
    if (this.isMongoConnected) {
      return UserModel.findOne({ email: clean }).lean();
    }
    return this.memUsers.find((u) => u.email === clean) || null;
  }

  async findUserById(id: string): Promise<UserRecord | null> {
    if (this.isMongoConnected) {
      try {
        return await UserModel.findById(id).lean();
      } catch {
        return null;
      }
    }
    return this.memUsers.find((u) => u._id === id) || null;
  }

  async createUser(payload: {
    fullName: string;
    email: string;
    passwordHash: string;
    role?: 'customer' | 'admin';
  }): Promise<UserRecord> {
    const cleanEmail = payload.email.trim().toLowerCase();
    const record: UserRecord = {
      fullName: payload.fullName.trim(),
      email: cleanEmail,
      passwordHash: payload.passwordHash,
      role: payload.role || 'customer',
      createdAt: new Date().toISOString(),
    };
    if (this.isMongoConnected) {
      const created = await UserModel.create(record);
      return created.toObject();
    }
    const created: UserRecord = { ...record, _id: 'usr-' + Date.now() };
    this.memUsers.push(created);
    return created;
  }

  async getProjectsByUser(userId: string): Promise<InvitationProject[]> {
    if (this.isMongoConnected) {
      return InvitationProjectModel.find({ userId }).sort({ createdAt: -1 }).lean();
    }
    return this.memProjects.filter((p) => p.userId === userId);
  }

  async createFullProject(
    userId: string,
    draft: Partial<InvitationProject>
  ): Promise<InvitationProject> {
    const tplSlug = draft.templateSlug || 'emeraude-velours-royal';
    const tpl = (await this.getTemplateBySlug(tplSlug)) || this.memTemplates[0];
    const p1 = draft.coupleOrHostNames?.partner1?.trim() || 'Amal';
    const p2 = draft.coupleOrHostNames?.partner2?.trim() || '';
    const rawBase = (p2 ? `${p1}-et-${p2}` : p1)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'mon-evenement';

    const existing = await this.getProjectBySlug(rawBase);
    const finalSlug = existing
      ? `${rawBase}-${Math.floor(100 + Math.random() * 899)}`
      : rawBase;

    const base = structuredClone(SEED_DEMO_PROJECT);
    const newProj: InvitationProject = {
      ...base,
      ...draft,
      _id: undefined,
      userId,
      templateId: tpl._id || tpl.slug,
      templateSlug: tpl.slug,
      slug: finalSlug,
      status: 'draft',
      stats: {
        views: 0,
        uniqueOpens: 0,
        confirmedAdults: 0,
        confirmedChildren: 0,
        declinedCount: 0,
      },
      publishedAt: undefined,
    };

    if (this.isMongoConnected) {
      const { _id, ...toSave } = newProj;
      const created = await InvitationProjectModel.create(toSave);
      return created.toObject();
    }
    const memSaved: InvitationProject = { ...newProj, _id: 'proj-' + Date.now() };
    this.memProjects.unshift(memSaved);
    return memSaved;
  }

  // --- PROJECTS ---
  async getProjects(): Promise<InvitationProject[]> {
    if (this.isMongoConnected) {
      return InvitationProjectModel.find().lean();
    }
    return this.memProjects;
  }

  async getProjectBySlug(slugOrId: string): Promise<InvitationProject | null> {
    if (this.isMongoConnected) {
      const filter = mongoose.Types.ObjectId.isValid(slugOrId)
        ? { $or: [{ slug: slugOrId }, { _id: slugOrId }] }
        : { slug: slugOrId };
      return InvitationProjectModel.findOne(filter).lean();
    }
    return (
      this.memProjects.find((p) => p.slug === slugOrId || p._id === slugOrId) || null
    );
  }

  async createProjectFromTemplate(payload: {
    templateSlug: string;
    partner1: string;
    partner2?: string;
    customSlug?: string;
  }): Promise<InvitationProject> {
    const tpl =
      (await this.getTemplateBySlug(payload.templateSlug)) || this.memTemplates[0];
    const p1 = payload.partner1.trim() || 'Yasmine';
    const p2 = payload.partner2?.trim() || 'Mehdi';
    const baseSlug =
      payload.customSlug?.trim() ||
      `${p1}-${p2}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const existing = await this.getProjectBySlug(baseSlug);
    const finalSlug = existing ? `${baseSlug}-${Math.floor(100 + Math.random() * 899)}` : baseSlug;
    const monogram = `${p1.charAt(0).toUpperCase()} & ${p2.charAt(0).toUpperCase()}`;

    const newProj: InvitationProject = {
      ...structuredClone(SEED_DEMO_PROJECT),
      _id: 'proj-' + Date.now(),
      templateId: tpl._id || tpl.slug,
      templateSlug: tpl.slug,
      slug: finalSlug,
      status: 'draft',
      coupleOrHostNames: {
        partner1: p1,
        partner2: p2,
        monogramInitials: monogram,
      },
      contentI18n: {
        fr: {
          ...SEED_DEMO_PROJECT.contentI18n.fr!,
          primaryTitle: `${p1} & ${p2}`,
        },
        ar: {
          ...SEED_DEMO_PROJECT.contentI18n.ar!,
          primaryTitle: `${p1} و ${p2}`,
        },
        en: {
          ...SEED_DEMO_PROJECT.contentI18n.en!,
          primaryTitle: `${p1} & ${p2}`,
        },
      },
      designOverrides: {
        selectedPaletteId: tpl.colorPalettes[0]?.id || 'ivory-gold',
        envelopeColor: tpl.envelope.envelopeColor,
        waxSealColor: tpl.envelope.waxSealColor,
        headingScalePercent: 100,
        audioUrl: tpl.defaultAudioUrl || 'oriental-violin-serenade',
        audioEnabled: true,
        sectionOrder: structuredClone(tpl.defaultSectionOrder),
      },
      stats: {
        views: 1,
        uniqueOpens: 1,
        confirmedAdults: 0,
        confirmedChildren: 0,
        declinedCount: 0,
      },
    };

    if (this.isMongoConnected) {
      const { _id, ...doc } = newProj;
      const created = await InvitationProjectModel.create(doc);
      return created.toObject();
    }
    this.memProjects.unshift(newProj);
    return newProj;
  }

  async updateProject(
    slugOrId: string,
    updates: Partial<InvitationProject>
  ): Promise<InvitationProject | null> {
    const { _id, ...safeUpdates } = updates as any;
    if (this.isMongoConnected) {
      const filter = mongoose.Types.ObjectId.isValid(slugOrId)
        ? { $or: [{ slug: slugOrId }, { _id: slugOrId }] }
        : { slug: slugOrId };
      return InvitationProjectModel.findOneAndUpdate(
        filter,
        { $set: safeUpdates },
        { new: true }
      ).lean();
    }
    const idx = this.memProjects.findIndex(
      (p) => p.slug === slugOrId || p._id === slugOrId
    );
    if (idx === -1) return null;
    this.memProjects[idx] = {
      ...this.memProjects[idx],
      ...safeUpdates,
    };
    return this.memProjects[idx];
  }

  // --- GUESTS & RSVP ---
  async getGuestsByProject(projectId: string): Promise<GuestRecord[]> {
    if (this.isMongoConnected) {
      return GuestModel.find({ projectId }).lean();
    }
    return this.memGuests.filter((g) => g.projectId === projectId);
  }

  async getGuestByToken(
    projectId: string,
    token: string
  ): Promise<GuestRecord | null> {
    if (this.isMongoConnected) {
      return GuestModel.findOne({ projectId, uniqueToken: token }).lean();
    }
    return (
      this.memGuests.find(
        (g) => g.projectId === projectId && g.uniqueToken === token
      ) || null
    );
  }

  async addGuest(guest: Omit<GuestRecord, '_id'>): Promise<GuestRecord> {
    if (this.isMongoConnected) {
      const created = await GuestModel.create(guest);
      return created.toObject();
    }
    const record: GuestRecord = {
      ...guest,
      _id: 'guest-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    };
    this.memGuests.unshift(record);
    return record;
  }

  async getRsvpsByProject(projectId: string): Promise<RsvpResponseRecord[]> {
    const pid = String(projectId);
    if (this.isMongoConnected) {
      return RsvpResponseModel.find({ projectId: pid }).sort({ createdAt: -1 }).lean();
    }
    return this.memRsvps.filter((r) => String(r.projectId) === pid);
  }

  async submitRsvp(
    payload: Omit<RsvpResponseRecord, '_id' | 'submittedAt'>
  ): Promise<{ rsvp: RsvpResponseRecord; project: InvitationProject | null }> {
    const pid = String(payload.projectId);
    const submittedAt = new Date().toISOString();
    let newRsvp: RsvpResponseRecord;

    if (this.isMongoConnected) {
      const created = await RsvpResponseModel.create({
        ...payload,
        projectId: pid,
        submittedAt,
      });
      newRsvp = created.toObject();
    } else {
      newRsvp = {
        ...payload,
        projectId: pid,
        _id: 'rsvp-' + Date.now(),
        submittedAt,
      };
      this.memRsvps.unshift(newRsvp);
    }

    // Update guest record if token matched
    if (payload.guestToken) {
      if (this.isMongoConnected) {
        await GuestModel.findOneAndUpdate(
          { projectId: pid, uniqueToken: payload.guestToken },
          {
            rsvpStatus: payload.status,
            confirmedAdults: payload.status === 'confirmed' ? payload.adultsCount : 0,
            confirmedChildren:
              payload.status === 'confirmed' ? payload.childrenCount : 0,
            attendingSubEventIds: payload.attendingSubEventIds,
          }
        );
      } else {
        const gIdx = this.memGuests.findIndex(
          (g) =>
            String(g.projectId) === pid &&
            g.uniqueToken === payload.guestToken
        );
        if (gIdx >= 0) {
          this.memGuests[gIdx] = {
            ...this.memGuests[gIdx],
            rsvpStatus: payload.status,
            confirmedAdults:
              payload.status === 'confirmed' ? payload.adultsCount : 0,
            confirmedChildren:
              payload.status === 'confirmed' ? payload.childrenCount : 0,
            attendingSubEventIds: payload.attendingSubEventIds,
          };
        }
      }
    }

    // Recalculate project stats accurately from all RSVPs
    const allRsvps = await this.getRsvpsByProject(pid);
    const confirmedAdults = allRsvps
      .filter((r) => r.status === 'confirmed')
      .reduce((acc, r) => acc + (Number(r.adultsCount) || 1), 0);
    const confirmedChildren = allRsvps
      .filter((r) => r.status === 'confirmed')
      .reduce((acc, r) => acc + (Number(r.childrenCount) || 0), 0);
    const declinedCount = allRsvps.filter((r) => r.status === 'declined').length;

    const proj = await this.getProjectBySlug(pid);
    const updatedProj = proj
      ? await this.updateProject(proj.slug, {
          stats: {
            views: Math.max(proj.stats?.views || 0, allRsvps.length),
            uniqueOpens: Math.max(proj.stats?.uniqueOpens || 0, allRsvps.length),
            confirmedAdults,
            confirmedChildren,
            declinedCount,
          },
        })
      : null;

    return { rsvp: newRsvp, project: updatedProj };
  }

  // --- ORDERS & CHECKOUT (Konnect + Promo Codes) ---
  async processCheckout(payload: {
    projectSlug: string;
    planTier: 'essentiel' | 'prestige' | 'royal';
    currency: 'TND' | 'EUR' | 'USD' | 'CAD';
    gateway: 'konnect' | 'stripe' | 'promo_code';
    promoCode?: string;
    addOns: string[];
  }): Promise<{
    order: OrderRecord;
    project: InvitationProject | null;
    paymentUrl?: string;
  }> {
    const pricingTable: Record<
      'essentiel' | 'prestige' | 'royal',
      Record<'TND' | 'EUR' | 'USD' | 'CAD', number>
    > = {
      essentiel: { TND: 49, EUR: 19, USD: 19, CAD: 25 },
      prestige: { TND: 89, EUR: 35, USD: 39, CAD: 49 },
      royal: { TND: 139, EUR: 55, USD: 59, CAD: 75 },
    };

    let amount = pricingTable[payload.planTier][payload.currency] || 89;
    if (payload.addOns.includes('photo_album')) {
      amount += payload.currency === 'TND' ? 29 : 12;
    }
    if (payload.addOns.includes('concierge')) {
      amount += payload.currency === 'TND' ? 39 : 15;
    }

    // Partner / Promo code support (e.g. EVINORA-VIP, INVITINI-VIP, PARTNER100, MABROUK20)
    const code = payload.promoCode?.trim().toUpperCase();
    if (code === 'EVINORA-VIP' || code === 'INVITINI-VIP' || code === 'PARTNER-FREE') {
      amount = 0;
    } else if (code === 'MABROUK20') {
      amount = Math.round(amount * 0.8);
    }

    const proj = await this.getProjectBySlug(payload.projectSlug);
    const order: OrderRecord = {
      _id: 'ord-' + Date.now(),
      projectId: proj?._id || payload.projectSlug,
      userId: proj?.userId || 'user-demo-1',
      planTier: payload.planTier,
      addOns: payload.addOns,
      amount,
      currency: payload.currency,
      gateway: payload.gateway,
      promoCodeUsed: code,
      gatewayPaymentId:
        payload.gateway === 'konnect'
          ? 'KONNECT-PAY-' + Date.now()
          : 'PROMO-' + Date.now(),
      status: 'paid',
      paidAt: new Date().toISOString(),
    };

    if (this.isMongoConnected) {
      const { _id, ...orderDoc } = order;
      await OrderModel.create(orderDoc);
    } else {
      this.memOrders.unshift(order);
    }

    const updatedProj = proj
      ? await this.updateProject(proj.slug, {
        status: 'published',
        planTier: payload.planTier,
        publishedAt: new Date().toISOString(),
      })
      : null;

    return {
      order,
      project: updatedProj,
    };
  }
}

export const repository = new DataRepository();
