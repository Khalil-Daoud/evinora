import {
  TemplateManifest,
  InvitationProject,
  SubEventItem,
} from '../../../shared/models/invitation.models';
import {
  SEED_TEMPLATES,
  SEED_DEMO_PROJECT,
  SEED_GUESTS,
  SEED_RSVPS,
} from '../../../backend/src/seed/seedData';

export interface GuestItem {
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
}

export interface RsvpWishItem {
  _id?: string;
  projectId: string;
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

export interface ProjectBundleResponse {
  project: InvitationProject;
  template: TemplateManifest;
  guest: GuestItem | null;
  activeGroupCode: string;
  visibleSubEvents: SubEventItem[];
  recentWishes: RsvpWishItem[];
}

// Env-aware API URL (auto-appends /api if omitted in VITE_API_URL)
const rawApiUrl = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api'
).replace(/\/+$/, '');
const API_BASE = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 1500
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function authHeaders(overrideToken?: string): Record<string, string> {
  const token =
    overrideToken ||
    (typeof window !== 'undefined' ? localStorage.getItem('evinora_auth_token') : null);
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
}

// Local state store that syncs with the Node/Express API or runs standalone seamlessly
let localTemplates: TemplateManifest[] = structuredClone(SEED_TEMPLATES);
let localProject: InvitationProject = structuredClone(SEED_DEMO_PROJECT);
let localGuests: GuestItem[] = structuredClone(SEED_GUESTS);
let localRsvps: RsvpWishItem[] = structuredClone(SEED_RSVPS);

export const invitiniApi = {
  /** Synchronous instant bootstrap for 0ms First Paint on Landing Page */
  getInstantLandingData(): {
    templates: TemplateManifest[];
    demoProject: InvitationProject;
    demoTemplate: TemplateManifest;
  } {
    const heroTpl =
      localTemplates.find((tpl) => tpl.slug === 'emeraude-velours-royal') ||
      localTemplates[0];
    return {
      templates: localTemplates,
      demoProject: localProject,
      demoTemplate: heroTpl,
    };
  },

  async getTemplates(): Promise<TemplateManifest[]> {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/templates`);
      if (res.ok) {
        const data = await res.json();
        localTemplates = data;
        return data;
      }
    } catch {
      // Seamless fallback to local seeded templates if backend port 3000 isn't started yet
    }
    return localTemplates;
  },

  async getProjectBundle(
    slug: string,
    query?: { g?: string; inv?: string }
  ): Promise<ProjectBundleResponse> {
    try {
      const params = new URLSearchParams();
      if (query?.g) params.set('g', query.g);
      if (query?.inv) params.set('inv', query.inv);
      const qs = params.toString() ? `?${params.toString()}` : '';
      const res = await fetchWithTimeout(`${API_BASE}/projects/${slug}${qs}`);
      if (res.ok) {
        const bundle: ProjectBundleResponse = await res.json();
        localProject = bundle.project;
        return bundle;
      }
    } catch {
      // Fallback calculation using localProject
    }

    const template =
      localTemplates.find((t) => t.slug === localProject.templateSlug) ||
      localTemplates[0];
    const guest = query?.inv
      ? localGuests.find((g) => g.uniqueToken === query.inv) || null
      : null;
    const activeGroupCode = guest?.audienceGroupCode || query?.g || 'all';
    const grp =
      localProject.audienceGroups.find((g) => g.code === activeGroupCode) ||
      localProject.audienceGroups[0];
    const visibleSubEvents = grp
      ? localProject.subEvents.filter((e) => grp.allowedSubEventIds.includes(e.id))
      : localProject.subEvents;

    return {
      project: structuredClone(localProject),
      template: structuredClone(template),
      guest,
      activeGroupCode,
      visibleSubEvents,
      recentWishes: localRsvps.filter((r) => r.message && r.message.trim().length > 0),
    };
  },

  async createPersonalProject(
    draftProject: InvitationProject,
    overrideToken?: string
  ): Promise<InvitationProject> {
    const res = await fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: authHeaders(overrideToken),
      body: JSON.stringify({ draftProject }),
    });
    if (res.ok) {
      const saved = await res.json();
      localProject = saved;
      return saved;
    }
    throw new Error('Impossible de créer votre projet');
  },

  async saveProject(
    slug: string,
    updates: InvitationProject,
    overrideToken?: string
  ): Promise<InvitationProject> {
    localProject = structuredClone(updates);
    try {
      const res = await fetch(`${API_BASE}/projects/${slug}`, {
        method: 'PUT',
        headers: authHeaders(overrideToken),
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const saved = await res.json();
        localProject = saved;
        return saved;
      }
    } catch {
      // Saved in local state
    }
    return localProject;
  },

  async getGuestsAndRsvps(
    slug: string
  ): Promise<{ guests: GuestItem[]; rsvps: RsvpWishItem[] }> {
    try {
      const res = await fetchWithTimeout(`${API_BASE}/projects/${slug}/guests`, {
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        localGuests = data.guests;
        localRsvps = data.rsvps;
        return data;
      }
    } catch {
      // Use local store
    }
    return { guests: structuredClone(localGuests), rsvps: structuredClone(localRsvps) };
  },

  async addGuest(
    slug: string,
    payload: {
      fullName: string;
      phone?: string;
      audienceGroupCode: string;
      maxAllowedPlusOnes: number;
    }
  ): Promise<GuestItem> {
    try {
      const res = await fetch(`${API_BASE}/projects/${slug}/guests`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const created = await res.json();
        localGuests = [created, ...localGuests];
        return created;
      }
    } catch {
      // Fallback
    }
    const token =
      payload.fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(100 + Math.random() * 899);
    const created: GuestItem = {
      _id: 'guest-' + Date.now(),
      projectId: localProject._id || 'proj-yasmine-mehdi',
      fullName: payload.fullName,
      phone: payload.phone,
      audienceGroupCode: payload.audienceGroupCode,
      uniqueToken: token,
      maxAllowedPlusOnes: payload.maxAllowedPlusOnes,
      rsvpStatus: 'pending',
      confirmedAdults: 0,
      confirmedChildren: 0,
      attendingSubEventIds: [],
      qrCodeToken: 'INV-QR-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
      checkedIn: false,
    };
    localGuests = [created, ...localGuests];
    return created;
  },

  async submitRsvp(
    slug: string,
    payload: {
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
    }
  ): Promise<{ rsvp: RsvpWishItem; project: InvitationProject }> {
    try {
      const res = await fetch(`${API_BASE}/projects/${slug}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const data = await res.json();
        localProject = data.project;
        localRsvps = [data.rsvp, ...localRsvps];
        return data;
      }
    } catch {
      // Fallback
    }

    const rsvp: RsvpWishItem = {
      _id: 'rsvp-' + Date.now(),
      projectId: localProject._id || 'proj-yasmine-mehdi',
      ...payload,
      submittedAt: new Date().toISOString(),
    };
    localRsvps = [rsvp, ...localRsvps];
    if (payload.status === 'confirmed') {
      localProject.stats.confirmedAdults += payload.adultsCount;
      localProject.stats.confirmedChildren += payload.childrenCount;
    } else {
      localProject.stats.declinedCount += 1;
    }
    return { rsvp, project: structuredClone(localProject) };
  },

  async processCheckout(
    payload: {
      projectSlug: string;
      planTier: 'essentiel' | 'prestige' | 'royal';
      currency: string;
      gateway: 'konnect' | 'promo_code';
      promoCode?: string;
    },
    overrideToken?: string
  ): Promise<{ project: InvitationProject }> {
    try {
      const res = await fetch(`${API_BASE}/checkout`, {
        method: 'POST',
        headers: authHeaders(overrideToken),
        body: JSON.stringify({ ...payload, addOns: [] }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.project) localProject = data.project;
        return data;
      }
    } catch {
      // Fallback
    }
    localProject.status = 'published';
    localProject.planTier = payload.planTier;
    localProject.publishedAt = new Date().toISOString();
    return { project: structuredClone(localProject) };
  },

  async upsertTemplateManifest(manifest: TemplateManifest): Promise<TemplateManifest> {
    try {
      const res = await fetch(`${API_BASE}/admin/templates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(manifest),
      });
      if (res.ok) {
        const saved = await res.json();
        const idx = localTemplates.findIndex((t) => t.slug === saved.slug);
        if (idx >= 0) localTemplates[idx] = saved;
        else localTemplates.push(saved);
        return saved;
      }
    } catch {
      // Fallback
    }
    const idx = localTemplates.findIndex((t) => t.slug === manifest.slug);
    if (idx >= 0) localTemplates[idx] = manifest;
    else localTemplates.push(manifest);
    return manifest;
  },
};
