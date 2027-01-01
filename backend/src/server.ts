import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { repository } from './services/repository';
import {
  AuthedRequest,
  attachAuthUser,
  requireAuth,
  requireAdmin,
  createRateLimiter,
  hashPassword,
  verifyPassword,
  signJwt,
} from './services/authService';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/invitini';

const ALLOWED_ORIGINS = [
  'https://evinora.vercel.app',
  'http://localhost:4200',
  'http://127.0.0.1:4200',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
];

app.disable('x-powered-by');
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        ALLOWED_ORIGINS.includes(origin) ||
        ALLOWED_ORIGINS.includes('*') ||
        /^https:\/\/evinora[a-z0-9-]*\.vercel\.app$/i.test(origin)
      ) {
        callback(null, true);
      } else {
        callback(new Error('Origine CORS non autorisée'));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(attachAuthUser);

const authLimiter = createRateLimiter(15 * 60 * 1000, 25);
const rsvpLimiter = createRateLimiter(15 * 60 * 1000, 30);

// 0. Authentication (Register / Login / Current Session)
app.post('/api/auth/register', authLimiter, async (req: Request, res: Response) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password || String(password).length < 6) {
      return res.status(400).json({
        error: 'Veuillez renseigner votre nom, email et un mot de passe (min. 6 caractères).',
      });
    }
    const existing = await repository.findUserByEmail(email);
    if (existing) {
      return res.status(409).json({
        error: 'Un compte existe déjà avec cet email. Connectez-vous !',
      });
    }
    const user = await repository.createUser({
      fullName,
      email,
      passwordHash: hashPassword(password),
      role: 'customer',
    });
    const token = signJwt({
      userId: String(user._id),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
    res.status(201).json({
      token,
      user: {
        id: String(user._id),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', authLimiter, async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email et mot de passe requis.' });
    }
    const user = await repository.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }
    const token = signJwt({
      userId: String(user._id),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
    });
    res.json({
      token,
      user: {
        id: String(user._id),
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const authUser = req.authUser!;
    const myProjects = await repository.getProjectsByUser(authUser.userId);
    res.json({
      user: {
        id: authUser.userId,
        fullName: authUser.fullName,
        email: authUser.email,
        role: authUser.role,
      },
      projects: myProjects,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 1. Health & Diagnostics
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'Evinora Modular API',
    databaseMode: repository.isMongoConnected ? 'mongodb' : 'in-memory-seeded',
    databaseError: repository.isMongoConnected ? null : repository.lastMongoError,
    timestamp: new Date().toISOString(),
  });
});

// 2. Template Marketplace Catalog & Admin Template Engine
app.get('/api/templates', async (req: Request, res: Response) => {
  try {
    const { category, tier, lang } = req.query as Record<string, string>;
    const templates = await repository.getTemplates({ category, tier, lang });
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(templates);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/templates/:slug', async (req: Request, res: Response) => {
  try {
    const tpl = await repository.getTemplateBySlug(req.params.slug);
    if (!tpl) return res.status(404).json({ error: 'Template introuvable' });
    res.json(tpl);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Admin endpoint: Create or update a Data-Driven Template JSON Manifest without code rebuild
app.post('/api/admin/templates', requireAuth, requireAdmin, async (req: AuthedRequest, res: Response) => {
  try {
    const manifest = req.body;
    if (!manifest?.slug || !manifest?.nameI18n?.fr) {
      return res
        .status(400)
        .json({ error: 'Le manifest du modèle doit contenir un slug et nameI18n.fr' });
    }
    const saved = await repository.upsertTemplate(manifest);
    res.status(201).json(saved);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Invitation Projects (Studio, Dashboard & Public Invitation Engine)
app.get('/api/projects', requireAuth, requireAdmin, async (_req: AuthedRequest, res: Response) => {
  try {
    const projects = await repository.getProjects();
    res.json(projects);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const userId = req.authUser!.userId;
    if (req.body.draftProject) {
      const created = await repository.createFullProject(userId, req.body.draftProject);
      return res.status(201).json(created);
    }
    const { templateSlug, partner1, partner2, customSlug } = req.body;
    const project = await repository.createProjectFromTemplate({
      templateSlug: templateSlug || 'emeraude-velours-royal',
      partner1: partner1 || 'Yasmine',
      partner2: partner2 || 'Mehdi',
      customSlug,
    });
    const owned = await repository.updateProject(project.slug, { userId });
    res.status(201).json(owned || project);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Get full project + template manifest + guest context for `/i/:slug` or `/studio/:slug`
app.get('/api/projects/:slug', async (req: Request, res: Response) => {
  try {
    const project = await repository.getProjectBySlug(req.params.slug);
    if (!project) {
      return res.status(404).json({ error: 'Invitation introuvable' });
    }
    const template =
      (await repository.getTemplateBySlug(project.templateSlug)) ||
      (await repository.getTemplates())[0];

    const guestToken = req.query.inv as string | undefined;
    const groupCodeQuery = req.query.g as string | undefined;

    const pid = project._id ? String(project._id) : '';
    let guest = null;
    if (guestToken && pid) {
      guest = await repository.getGuestByToken(pid, guestToken);
    }

    // Determine active Audience Group filter
    const activeGroupCode =
      guest?.audienceGroupCode || groupCodeQuery || 'all';
    const audienceGroup =
      project.audienceGroups.find((g) => g.code === activeGroupCode) ||
      project.audienceGroups[0];

    const visibleSubEvents = audienceGroup
      ? project.subEvents.filter((ev) =>
          audienceGroup.allowedSubEventIds.includes(ev.id)
        )
      : project.subEvents;

    const rsvps = pid
      ? await repository.getRsvpsByProject(pid)
      : [];

    // Keep project stats dynamically synced with real MongoDB RSVPs
    const confirmedAdults = rsvps
      .filter((r) => r.status === 'confirmed')
      .reduce((acc, r) => acc + (Number(r.adultsCount) || 1), 0);
    const confirmedChildren = rsvps
      .filter((r) => r.status === 'confirmed')
      .reduce((acc, r) => acc + (Number(r.childrenCount) || 0), 0);
    const declinedCount = rsvps.filter((r) => r.status === 'declined').length;

    const syncedProject = {
      ...project,
      stats: {
        views: Math.max(project.stats?.views || 0, rsvps.length),
        uniqueOpens: Math.max(project.stats?.uniqueOpens || 0, rsvps.length),
        confirmedAdults: Math.max(project.stats?.confirmedAdults || 0, confirmedAdults),
        confirmedChildren: Math.max(project.stats?.confirmedChildren || 0, confirmedChildren),
        declinedCount: Math.max(project.stats?.declinedCount || 0, declinedCount),
      },
    };

    res.json({
      project: syncedProject,
      template,
      guest,
      activeGroupCode,
      visibleSubEvents,
      recentWishes: rsvps
        .filter((r) => r.message && r.message.trim().length > 0)
        .slice(0, 12),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/:slug', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const existing = await repository.getProjectBySlug(req.params.slug);
    if (!existing) return res.status(404).json({ error: 'Projet introuvable' });

    // If user edits the public demo project, fork a personal copy owned by them!
    if (existing.slug === 'yasmine-et-mehdi' && existing.userId !== req.authUser!.userId) {
      const personalCopy = await repository.createFullProject(req.authUser!.userId, req.body);
      return res.json(personalCopy);
    }

    if (existing.userId !== req.authUser!.userId && req.authUser!.role !== 'admin') {
      return res.status(403).json({ error: 'Accès refusé : vous n’êtes pas propriétaire de ce projet.' });
    }

    const updated = await repository.updateProject(req.params.slug, req.body);
    res.json(updated);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. WhatsApp / Social OpenGraph SSR Helper Endpoint for `/i/:slug`
const escapeHtml = (str: string) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

app.get('/api/public/og/:slug', async (req: Request, res: Response) => {
  const project = await repository.getProjectBySlug(req.params.slug);
  if (!project) return res.status(404).send('Not found');
  const couple = project.coupleOrHostNames.partner2
    ? `${project.coupleOrHostNames.partner1} & ${project.coupleOrHostNames.partner2}`
    : project.coupleOrHostNames.partner1;
  const title = escapeHtml(`${couple} — Invitation Officielle | EVINORA`);
  const desc = escapeHtml(
    project.contentI18n.fr?.invitationIntroText ||
      'Touchez le sceau de cire pour ouvrir votre faire-part digital et confirmer votre présence.'
  );
  const rawImg = project.coverPhotoUrl || '';
  const img = escapeHtml(
    rawImg.startsWith('http://') || rawImg.startsWith('https://')
      ? rawImg
      : 'https://evinora.vercel.app/assets/envelope/velvet-royal-navy.jpg'
  );
  const canonicalUrl = escapeHtml(`https://evinora.vercel.app/i/${project.slug}`);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.send(`<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta property="og:site_name" content="EVINORA" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${desc}" />
  <meta property="og:image" content="${img}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${desc}" />
  <meta name="twitter:image" content="${img}" />
  <meta name="robots" content="noindex, nofollow" />
</head>
<body>Redirection vers l'invitation de ${title}...</body>
</html>`);
});

// 5. Guest Management & RSVP Endpoints
app.get('/api/projects/:slug/guests', async (req: AuthedRequest, res: Response) => {
  try {
    const proj = await repository.getProjectBySlug(req.params.slug);
    if (!proj || !proj._id) return res.status(404).json({ error: 'Projet introuvable' });
    // Protect private guest lists (phone numbers & RSVPs) for all non-demo projects
    if (proj.slug !== 'yasmine-et-mehdi') {
      if (!req.authUser) {
        return res.status(401).json({ error: 'Connexion requise pour accéder à la liste des invités.' });
      }
      if (proj.userId !== req.authUser.userId && req.authUser.role !== 'admin') {
        return res.status(403).json({ error: 'Accès refusé à cette liste d’invités.' });
      }
    }
    const guests = await repository.getGuestsByProject(proj._id);
    const rsvps = await repository.getRsvpsByProject(proj._id);
    res.json({ guests, rsvps });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects/:slug/guests', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const proj = await repository.getProjectBySlug(req.params.slug);
    if (!proj || !proj._id) return res.status(404).json({ error: 'Projet introuvable' });
    if (
      proj.slug !== 'yasmine-et-mehdi' &&
      proj.userId !== req.authUser!.userId &&
      req.authUser!.role !== 'admin'
    ) {
      return res.status(403).json({ error: 'Accès refusé.' });
    }
    const { fullName, phone, audienceGroupCode, maxAllowedPlusOnes } = req.body;
    const slugToken =
      fullName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
      '-' +
      Math.floor(100 + Math.random() * 899);

    const guest = await repository.addGuest({
      projectId: proj._id,
      fullName,
      phone,
      audienceGroupCode: audienceGroupCode || 'all',
      uniqueToken: slugToken,
      maxAllowedPlusOnes: Number(maxAllowedPlusOnes) || 2,
      rsvpStatus: 'pending',
      confirmedAdults: 0,
      confirmedChildren: 0,
      attendingSubEventIds: [],
      qrCodeToken: 'INV-QR-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
      checkedIn: false,
    });
    res.status(201).json(guest);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects/:slug/rsvp', rsvpLimiter, async (req: Request, res: Response) => {
  try {
    const proj = await repository.getProjectBySlug(req.params.slug);
    if (!proj || !proj._id) return res.status(404).json({ error: 'Projet introuvable' });

    const {
      guestToken,
      guestName,
      guestPhone,
      audienceGroupCode,
      status,
      adultsCount,
      childrenCount,
      attendingSubEventIds,
      dietaryNotes,
      message,
    } = req.body;

    if (!guestName || !status) {
      return res
        .status(400)
        .json({ error: 'Veuillez renseigner votre nom et votre réponse.' });
    }

    const result = await repository.submitRsvp({
      projectId: proj._id,
      guestToken,
      guestName,
      guestPhone,
      audienceGroupCode: audienceGroupCode || 'all',
      status,
      adultsCount: Number(adultsCount) || 1,
      childrenCount: Number(childrenCount) || 0,
      attendingSubEventIds: Array.isArray(attendingSubEventIds)
        ? attendingSubEventIds
        : proj.subEvents.map((e) => e.id),
      dietaryNotes,
      message,
    });

    res.status(201).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Checkout & Publication Unlock (Konnect TND/Intl + Promo Code Engine)
app.post('/api/checkout', requireAuth, async (req: AuthedRequest, res: Response) => {
  try {
    const { projectSlug, planTier, currency, gateway, promoCode, addOns } = req.body;
    const result = await repository.processCheckout({
      projectSlug: projectSlug || 'yasmine-et-mehdi',
      planTier: planTier || 'prestige',
      currency: currency || 'TND',
      gateway: gateway || 'konnect',
      promoCode,
      addOns: Array.isArray(addOns) ? addOns : [],
    });
    res.status(201).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

function bootstrap() {
  // Start HTTP server immediately so Render health check passes in < 1s
  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`[EVINORA Backend] API listening on http://0.0.0.0:${PORT}`);
  });
  // Connect to MongoDB Atlas in background (never blocks port binding!)
  repository.init(MONGO_URI).catch((err) => {
    console.error('[EVINORA DB] Unexpected init error:', err?.message || err);
  });
}

bootstrap();
