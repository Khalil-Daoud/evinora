# Product Requirements Document (PRD): Invitini
**Premium Digital Wedding & Event Invitation Platform**  
**Version:** 1.0 (Phase 1 — Product Discovery)  
**Status:** Draft for Founder Review & Validation

---

## 1. Executive Summary

**Invitini** is a B2C and B2B2C SaaS platform enabling couples, families, and event organizers in Tunisia, the Tunisian diaspora, and international markets to create, customize, publish, and manage luxury interactive digital invitations ("mini-websites" with cinematic envelope openings) alongside end-to-end guest and multi-event RSVP management.

> [!IMPORTANT]
> **Critical Founder Challenge — Moving Beyond "Pretty Digital Cards"**  
> Our market research shows that local competitors (**Inviti.tn**, **Invitily.co**, **InviteMe.tn**, **3irsi.com**) already offer animated bilingual invitations with RSVP and Google Maps. To win and justify premium margins, Invitini cannot just be "another template gallery." Our unfair advantage must rest on three pillars that local competitors struggle with:
> 1. **Cultural Multi-Event & Subgroup Orchestration:** Native handling of multi-day Tunisian/Maghreb weddings (*Henna, Outiya, Hammam, Sahriya, Walima/Reception*) where guest visibility changes per link (e.g., colleagues only see the Wedding Reception; close family sees Henna + Outiya + Reception).
> 2. **Frictionless Diaspora & Local Checkout:** Direct online self-serve checkout supporting both Tunisian cards/E-Dinar (via Konnect) and international EUR/CAD/USD cards, eliminating the offline "pay through a partner or cash transfer" friction still common on Tunisian platforms.
> 3. **Hybrid Customization Engine:** Combining a **< 3-minute Quick Customize flow** (for 85% of mobile users) with a **Guardrailed Visual Studio** (for the 15% who want bespoke layout adjustments without breaking typography or mobile responsiveness).

---

## 2. Product Vision

To become the leading luxury digital invitation and event guest-experience platform bridging the MENA/Mediterranean heritage with international design standards—where every celebration begins with an unforgettable digital unboxing experience and effortless guest coordination.

### Core Value Propositions
* **For Couples & Organizers:** Replace expensive paper printing (300–1,200+ TND / €250–€800+) and chaotic WhatsApp RSVP spreadsheets with a single luxury link that impresses elders and younger guests alike.
* **For Guests:** Zero-app-install cinematic invitation experience on mobile (WhatsApp-first), instant GPS routing to venues, 1-click calendar sync, and seamless RSVP.
* **For Event Partners (Photographers, Wedding Planners, Venues):** A white-label or commission-backed upsell product they can bundle into their packages.

---

## 3. Market Positioning

| Positioning Axis | Local Competitors (Inviti.tn, InviteMe.tn) | International Giants (Paperless Post, Greenvelope) | **Invitini Positioning** |
| :--- | :--- | :--- | :--- |
| **Aesthetic & Cultural Fit** | High Tunisian cultural fit; rigid layouts | High Western luxury; weak Arabic RTL & Maghreb rituals | **Bespoke Mediterranean, Oriental & International luxury with first-class Arabic RTL** |
| **Pricing Model** | One-time flat fee (39 to 149 TND) | Complex Coin systems or $99–$250+ per mailing | **Transparent one-time tiered event pass (TND & EUR/USD/CAD)** |
| **Delivery Channel** | WhatsApp link sharing | Email-first (SMS costs extra coins) | **WhatsApp-native & Personalized Guest Links first** |
| **Multi-Event Logic** | Basic list of dates on one card | Separate paid mailings per ceremony | **Single project, multi-ceremony visibility rules per guest group** |

---

## 4. Target Audiences

### Segment 1: Local Tunisian Couples & Families (Primary Volume)
* **Demographics:** Ages 24–38, urban centers (Tunis, Sousse, Sfax, Monastir, Nabeul, Bizerte).
* **Behavior:** Mobile-first (90%+ traffic on smartphones), heavy WhatsApp and Instagram users, price-sensitive but status-conscious (weddings are high-prestige family affairs).
* **Payment Preference:** Local CIB bank cards, La Poste E-Dinar, D17, Flouci, or partner voucher codes.

### Segment 2: Tunisian & Maghreb Diaspora (Primary Margin Driver)
* **Geography:** France (~60% of diaspora), Germany, Italy, Canada (Quebec), Belgium, Switzerland, UAE/Qatar.
* **Behavior:** Planning a summer wedding in Tunisia from Paris, Lyon, Munich, or Montreal. High purchasing power in EUR/CAD, high anxiety about remote guest coordination, bilingual needs (French/Arabic or German/Arabic for mixed or diaspora families).
* **Payment Preference:** Apple Pay, Google Pay, International Visa/Mastercard in EUR/CAD/USD.

### Segment 3: Non-Wedding Event Organizers (Repeat & Year-Round Revenue)
* **Reasoning:** Weddings in Tunisia are heavily seasonal (peak June–September, plus winter/spring windows around Ramadan). Relying 100% on weddings creates severe cash-flow seasonality.
* **Sub-segments:** Kids/Adult Birthdays, Baby Showers/Thour (Circumcision celebrations), Graduations (*Baccalauréat / Soutenance*), Corporate Galas & Product Launches.

---

## 5. Competitor Analysis (Verified Facts vs. Strategic Assumptions)

### A. Tunisian Competitors (Verified Market Data)

| Competitor | Verified Pricing | Verified Features | Identified Weaknesses & Our Opportunity |
| :--- | :--- | :--- | :--- |
| **Inviti.tn** *(by MakaLabs)* | **149 TND** flat one-time fee. Free draft/preview, pay to publish. | Interactive envelope/door opening, FR/AR bilingual templates (*Tunisian Heritage, Andalusia Golden*), music, countdown, GPS maps, RSVP, short links (`inviti.tn/Ab3xZ`). | **Weakness:** Payment relies heavily on offline partner networks (photographers, venues) or promo codes rather than frictionless multi-currency self-serve checkout. Rigid template editing (no visual layout tuning). Single high price point (149 TND) alienates smaller events (birthdays/fiançailles). |
| **Invitily.co** | **~55 TND** (Essentials) to **~95 TND** (Premium). | Mini wedding websites, smart RSVP, interactive maps, collaborative photo album, online seating plan. | **Weakness:** Feels more like a scrollable micro-site than a luxury stationery unboxing experience. |
| **InviteMe.tn** | **~39 TND** (Basic) to **~89 TND** (Premium). | Cinematic opening, Arabic calligraphy themes, RSVP dashboard, countdown, dress code. | **Weakness:** Limited diaspora localization (no German/English multi-language switcher per guest), limited customization depth. |
| **3irsi.com & Invitation.tn** | Entry-level local pricing. | Password-protected wedding sites, 14+ themes, QR codes, guestbook, RSVP. | **Weakness:** Older web-template aesthetic; lacks the refined editorial luxury of high-end stationery. |

### B. International Competitors (Verified Market Data)

| Competitor | Verified Pricing | Verified Features | Why They Fail the Tunisian / Diaspora Market |
| :--- | :--- | :--- | :--- |
| **Paperless Post** | Coin-based ($0.50–$1.50+ per guest; ~$75–$150 for 100 guests) or $250/yr Pro. | Best-in-class envelope opening, liner/stamp customization, designer collaborations. | **Punitive per-guest pricing** (Tunisian weddings have 250–600+ guests!). Poor WhatsApp sharing ergonomics (built for email delivery). Weak Arabic RTL typography and zero knowledge of Henna/Outiya multi-event structures. |
| **Greenvelope** | Tiered by guest count ($99–$119 for 100 guests; more for 300+ guests). | Envelope animation + music, custom colors/fonts, meal & survey tracking. | Very expensive for large guest lists; email/SMS-centric delivery doesn't fit WhatsApp family group culture. |
| **WithJoy (Joy)** | Free core wedding website + paid add-ons/domains. | Deep logistics, multi-event RSVP, seating charts, registries. | Lacks the luxury animated card/envelope unboxing that Tunisian and Mediterranean couples expect. Monetizes via US gift registries (irrelevant in Tunisia where *Mabrouk* cash envelopes are standard). |

---

## 6. User Personas

### Persona 1: Yasmine & Mehdi — The Diaspora Couple (High LTV)
* **Profile:** Both 29, Engineers living in Paris. Organizing a 350-guest wedding in Hammamet in August.
* **Events:** Bride's Henna (Day 1), Groom's Outiya (Day 2), Wedding Ceremony & Reception (Day 3).
* **Pain Points:** Half their guests are in Tunisia (need Arabic/French), 40 French colleagues are flying in from Paris (need French/English + hotel/flight tips, and are only invited to Day 3). Paper invitations cost €400+ and take weeks to hand-deliver in Tunisia via parents.
* **Goal:** Create a stunning bilingual/trilingual invitation in one evening, pay €35 online by Visa card, and generate separate WhatsApp links for "Full Wedding Family" vs. "Paris Friends (Day 3 Only)".

### Persona 2: Sarra & Mother Sonia — The Local Tunisian Bride & Family
* **Profile:** Sarra (26, Marketing Specialist in Sousse) & her mother Sonia (54).
* **Pain Points:** Mother Sonia cares deeply about traditional prestige (parents' family names *"Famille Ben Ali & Famille Trabelsi"*, Quranic verse or traditional blessing at the top, respectful Arabic calligraphy). Sarra wants modern minimal luxury, music, and an exact RSVP headcount so the caterer doesn't overcharge for 50 ghost guests.
* **Goal:** Preview the invitation with both families' names on her phone in 3 minutes, show her mother the Arabic version, pay 89 TND via local bank card or D17/Konnect, and track RSVPs live.

### Persona 3: Karim — The Wedding Photographer / Partner (B2B2C Channel)
* **Profile:** 34, runs a busy wedding photography studio in Tunis (45 weddings/year).
* **Goal:** Wants to offer a "Free Digital Invitation + Live Wedding Photo Album QR Code" in his 3,500 TND photography package. Buys a 20-invitation partner pack from Invitini at a 40% wholesale discount.

---

## 7. Functional Requirements

Requirements are prioritized using **MoSCoW** (**M**ust have for MVP, **S**hould have in early post-MVP, **C**ould have later).

### 7.1 Public Marketing Website & Marketplace
* **[M] Category & Style Filtering:** Filter templates by Event Type (Wedding, Henna/Outiya, Engagement, Birthday, Baby, Corporate), Aesthetic Style (Traditional Tunisian, Modern Minimal, Floral Luxury, Royal Gold), and Script/Language (Arabic RTL, French, English, Bilingual).
* **[M] Interactive Live Demo Drawer:** Users can click any template in the gallery and experience the actual envelope opening + music + scroll interaction on a simulated mobile frame or full screen *before* signing up.
* **[M] Dynamic Geo-Aware Pricing Page:** Displays TND pricing to Tunisian IPs and EUR/USD/CAD pricing to international IPs (with a manual currency toggle).

### 7.2 Hybrid Invitation Builder
* **[M] Mode 1 — Quick Customize (Form-Driven, Live Split-Screen Preview):**
  * Host/Couple names + optional Parents' family names (*"Les familles X et Y ont l'honneur..."*).
  * Religious/Cultural opening header selector (e.g., *Bismillah* calligraphy SVG, traditional Tunisian poetic opening, secular romantic quote, or custom text).
  * Multi-event schedule blocks (Title, Date, Start/End Time, Venue Name, Address, Google Maps URL/Coordinates, Dress Code).
  * Theme palette switcher (curated designer color tokens per template) and curated font-pair switcher.
  * Audio selector (curated royalty-free Oriental, Classical, Acoustic tracks + custom MP3 upload with start-timestamp trim).
  * Cover/Couple photo uploader with built-in aspect-ratio cropper.
* **[M] Mode 2 — Guardrailed Visual Studio (MVP Scoped):**
  * Instead of an unconstrained canvas where users accidentally break mobile responsiveness, MVP Mode 2 allows **Section & Layer Customization**: reorder sections, toggle decorative overlays (floral corners, gold frames, wax seal style/monogram), adjust typography scale/alignment/color per text block, reposition floating decorative stickers within safe zones, and customize the envelope (envelope color, inner liner pattern, wax seal initials).
* **[C] Mode 2 Phase 2 — Freeform Canvas Blocks:** Full X/Y drag-and-drop custom blocks within a responsive container grid.

### 7.3 Digital Invitation Rendering Engine (Guest Experience)
* **[M] 3-Stage Interactive Experience:**
  1. **Stage 1 (The Sealed Envelope / Gate):** Personalized greeting (*"Cher(e) [Guest Name]"* if using a personalized link), animated wax seal with couple's monogram.
  2. **Stage 2 (The Unboxing & Audio Trigger):** User tap triggers GSAP 60fps envelope opening (or traditional Tunisian studded door opening) and starts background audio cleanly (respecting iOS Safari / Android Chrome autoplay policies via the tap event).
  3. **Stage 3 (The Interactive Mini-Site):** Hero reveal, countdown timer, multi-event cards with "Open in Google Maps / Waze" and "Add to Calendar (.ics / Google Calendar)", photo gallery/story section, and embedded RSVP form.
* **[M] Bilingual / Dual-Language Toggle:** A floating pill (`FR | عربي` or `EN | FR`) allowing the guest to switch the invitation language if the host configured dual-language content.

### 7.4 Multi-Event & Guest Subgroup Engine
* **[M] Project → Sub-Events Hierarchy:** A single Invitation Project can contain 1 to 5 sub-events (e.g., *Hammam, Henna, Outiya, Cérémonie Civile, Soirée de Mariage*).
* **[M] Guest Groups & Visibility Filtering:** Host creates Audience Groups (e.g., *All Events*, *Soirée Only*, *Henna + Soirée*). Each Audience Group gets either:
  * A **Group Share Link** (e.g., `invitini.com/i/yasmine-mehdi?g=soiree`) for fast WhatsApp broadcasting, OR
  * **Individual Personalized Guest Links** (e.g., `invitini.com/i/yasmine-mehdi?inv=k8m2p`) that pre-fill the guest's name on the wax seal and cap their maximum allowed `+1` accompanying guests!

### 7.5 RSVP & Guest Management
* **[M] Smart RSVP Form:** Attendance status (Attending / Declining), per-sub-event checkboxes (only showing events the guest is invited to), number of adults/children (capped by host settings), dietary/note field, and warm wishes message (*Livre d'or*).
* **[M] Guest List Dashboard:** Add manually, bulk import via CSV/Excel, filter by status (Confirmed, Declined, Pending, Opened), one-click WhatsApp deep-link sender (`https://wa.me/{phone}?text=...` pre-filled with the guest's personalized invitation URL), and Excel/PDF export for caterers.

### 7.6 Post-MVP Modules (Phase 5 & 6)
* **[S] Entrance QR Code Pass & Scanner Web App:** Unique QR code generated upon RSVP confirmation; mobile web scanner for door hostesses to validate entry and prevent duplicate check-ins.
* **[S] Collaborative Live Photo Album:** QR code placed on reception tables allowing guests to upload wedding photos/videos straight from their phone browser into a moderated private gallery for the couple.
* **[C] Interactive Seating Chart:** Drag-and-drop confirmed guests onto reception tables.

---

## 8. Non-Functional Requirements

1. **Performance & Mobile Network Resilience:**
   * Total initial invitation payload (HTML + JS + CSS + Envelope Assets) must be **< 1.2 MB**, achieving **First Contentful Paint (FCP) < 1.5s** and **60fps animations** on mid-range Android devices.
   * Images uploaded by users must be automatically converted server-side to **WebP/AVIF** (max 1600px width, quality 82%) before storage on OVH S3.
2. **Social Sharing & OpenGraph SSR:**
   * WhatsApp, iMessage, and Messenger crawlers do **not** execute Angular client-side JavaScript to read meta tags. Public invitation URLs (`/i/:slug`) **must** serve dynamic server-rendered `<meta property="og:title">`, `og:description`, and a personalized `og:image` thumbnail so the WhatsApp link preview looks luxurious.
3. **First-Class RTL & Typography:**
   * Native logical CSS properties (`margin-inline-start`, `padding-inline-end`) across the entire app.
   * Zero broken Arabic ligatures (never apply positive `letter-spacing` to Arabic fonts in CSS/GSAP text animations; animate Arabic by word or line, never by split character!).
4. **Availability & Concurrency:**
   * 99.9% uptime. Public invitation pages must handle sudden WhatsApp broadcast spikes via aggressive caching.

---

## 9. User Journeys

### Journey 1: Host Creation-to-Publication ("Try Before You Buy" Flow)
1. Browse Gallery & Open Live Preview Modal.
2. Click **"Personnaliser ce modèle"** -> enters Quick Customize Editor (no signup wall before editing).
3. Enters couple names, family headers, dates, and sees live animated preview.
4. Clicks **"Sauvegarder & Publier"** -> 1-step authentication (Google / Email OTP).
5. Selects plan & completes checkout (Konnect for TND/Cards or Promo Code).
6. Custom URL `/i/custom-slug` activates immediately with WhatsApp Group & Guest Share Links.

### Journey 2: Guest Invitation & RSVP Flow
1. Receives WhatsApp link with rich OpenGraph preview card.
2. Taps link -> sees Stage 1 Sealed Envelope with *"Cher(e) [Nom]"* and golden monogram wax seal.
3. Taps wax seal -> GSAP envelope opening animation plays + background music fades in.
4. Scrolls through couple's story, live countdown, and only the sub-events assigned to their Audience Group.
5. Submits RSVP (Attendance + per-event selection + headcount + *Mabrouk* wish) and clicks "Open in Google Maps" or "Add to Calendar".

---

## 10. Application Sitemap

```text
Invitini Platform
├── 1. Public Marketing & Marketplace (SSR / Pre-rendered for SEO)
│   ├── / (Home — Value prop, interactive hero, featured templates, social proof)
│   ├── /templates (Filterable Marketplace Gallery)
│   │   ├── /templates/mariage (Wedding SEO Landing)
│   │   ├── /templates/henna-outiya (Traditional Tunisian SEO Landing)
│   │   ├── /templates/fiancailles (Engagement SEO Landing)
│   │   └── /templates/anniversaire-evenements (Events SEO Landing)
│   ├── /templates/:slug (Template Detail + Interactive Live Preview Modal)
│   ├── /tarifs (Geo-aware Pricing & Feature Comparison)
│   ├── /partenaires (B2B Wedding Planners, Photographers & Venues Program)
│   └── /faq & /contact
│
├── 2. Hybrid Studio (Editor)
│   └── /studio/:projectId (Split-screen Quick Customize & Guardrailed Visual Mode)
│
├── 3. Public Guest Experience (Ultra-fast, Mobile-First, Dynamic OG SSR)
│   ├── /i/:customSlug (Public or Group Invitation, e.g., /i/sarra-mehdi?g=famille)
│   ├── /i/:customSlug/rsvp-pass/:guestToken (Digital QR Entry Pass — Phase 5)
│   └── /album/:customSlug (Collaborative Photo Upload Portal — Phase 6)
│
├── 4. Customer Dashboard (/app/*)
│   ├── /app/overview (Project summary, live RSVP counters, quick share links)
│   ├── /app/events (Manage Sub-Events: Henna, Outiya, Reception, Maps, Dress code)
│   ├── /app/guests (Guest list, CSV import, Audience Groups, WhatsApp 1-click sender)
│   ├── /app/rsvps (Responses table, headcount breakdown, Guestbook wishes)
│   ├── /app/album (Moderate & download guest photos — Phase 6)
│   └── /app/billing (Invoices, plan upgrades, domain/slug settings)
│
└── 5. Admin Backoffice (/admin/*)
    ├── /admin/templates (No-code JSON Template Schema uploader, asset manager, pricing tier)
    ├── /admin/orders (Payments, Konnect/Intl webhooks status, manual activation)
    ├── /admin/partners (B2B promo codes, photographer wholesale packs, commission tracking)
    └── /admin/users & /admin/analytics
```

---

## 11. MVP Scope

### Included in MVP:
* **Public Website & Template Marketplace** (Localized in **FR, AR, EN**).
* **15 High-Impact Templates** (6 Luxury Wedding FR/AR, 3 Traditional Henna/Outiya, 2 Modern Minimalist International, 2 Engagement/Fiançailles, 2 Birthday/Celebration).
* **Mode 1 (Quick Customize) + Guardrailed Mode 2 (Section/Color/Typography/Seal/Sticker tuning)**.
* **Data-Driven Rendering Engine** with Envelope Opening, Audio playback, Countdown, and Google Maps/Waze links.
* **Multi-Event & Audience Group Visibility** (Core differentiator for Tunisian & Diaspora weddings).
* **RSVP System + Guest List + 1-Click WhatsApp Share Helper**.
* **Self-Serve Payment Integration (Konnect) + Partner Voucher/Promo Code Engine**.
* **Admin Dashboard** (Template JSON management, Order management, and Promo Codes).

### Deferred Post-MVP:
1. **Unconstrained Canva X/Y Drag-and-Drop Editor** (Deferred in favor of Guardrailed Visual Studio to guarantee mobile & RTL visual perfection).
2. **German (`DE`) Interface Localization** (Users can already write German text in invitations; full `DE` platform UI ships in Month 2).
3. **Door QR Scanner & Collaborative Photo Album** (Ship in Phase 5/6 right after launch).

---

## 12. Future Features (Post-MVP Roadmap)

* **Phase 5 (Event Day Logistics):** Unique Guest QR Entry Passes + Hostess Web Scanner App + Duplicate Check-in Prevention.
* **Phase 6 (Post-Event Memories):** Collaborative Wedding Photo & Video Album with printable table QR cards.
* **Phase 7 (B2B Partner Portal):** Self-serve portal for wedding planners, photographers, and printing houses to buy bulk credits.
* **Phase 8 (Interactive Seating Chart & Automated WhatsApp Cloud API Reminders).**

---

## 13. Business Model

1. **B2C One-Time Event Pass (Primary):** Free creation and unlimited previewing. One-time payment per published project. Zero forced subscriptions.
2. **A-la-Carte Add-Ons / Upsells at Checkout:**
   * *Collaborative Photo Album Add-on* (+29 TND / +€12).
   * *VIP Concierge Setup* (+39 TND / +€15 — "Send us your photos and text on WhatsApp, our designer sets it up for you in 24h").
   * *Forever Archive Extension* (+19 TND / +€9).
3. **B2B2C Wholesale Partner Packs:** Selling packs of 10 or 25 invitation codes to photographers, wedding planners, and printers at a 35–45% wholesale discount.

---

## 14. Pricing Strategy

| Feature / Tier | **Essentiel** *(Birthdays, Fiançailles, Single Event)* | **Prestige — ⭐ Most Popular** *(Complete Multi-Event Wedding)* | **Royal / Sur-Mesure** *(Full Wedding Suite + VIP Experience)* |
| :--- | :---: | :---: | :---: |
| **Tunisia Price (One-Time)** | **49 TND** | **89 TND** | **139 TND** |
| **International Price (EUR / CAD / USD)** | **€19** / $19 / $25 CAD | **€35** / $39 / $49 CAD | **€55** / $59 / $75 CAD |
| **Draft & Live Preview** | Free Unlimited | Free Unlimited | Free Unlimited |
| **Templates Included** | Standard & Event Collection | **All Luxury & Cultural Templates** | **All Templates + Exclusive Royal Seals** |
| **Number of Sub-Events** | 1 Event | **Up to 4 Events (Henna, Outiya, Wedding...)** | **Unlimited Sub-Events** |
| **Audience Groups (Visibility Rules)** | 1 Public Link | **Multiple Group Links + Personalized Links** | **Unlimited + Personalized Guest Links** |
| **Languages per Invitation** | Single Language (FR, AR, or EN) | **Bilingual Toggle (e.g., FR + AR)** | **Multilingual (FR + AR + EN/DE)** |
| **RSVP & Guest Management** | Up to 150 Guests | **Unlimited Guests + Excel Export** | **Unlimited + Entrance QR Code Pass** |
| **Background Music & Custom Audio** | Standard Library | **Full Library + Custom MP3 Upload** | **Full Library + Custom MP3** |
| **Collaborative Photo Album** | Optional Add-on (+29 TND / €12) | Optional Add-on (+29 TND / €12) | **Included** |
| **Publication Duration** | 6 Months | **12 Months** | **24 Months + Concierge Review** |

---

## 15. Technical Architecture Proposal

* **Frontend:** Angular (v18/19+) with `@angular/ssr` enabled for SEO landing pages and dynamic WhatsApp OpenGraph tags on `/i/:slug`, and rich CSR for the Studio (`/studio/*`) and Dashboard (`/app/*`).
* **Animations:** GSAP Timelines for 60fps envelope opening, wax seal fracture/fade, and scroll-triggered section reveals + CSS Custom Properties for instant theme switching.
* **Backend:** Modular Node.js + Express Monolith (`src/modules/{auth, templates, projects, guests, rsvp, payments, media, admin}`).
* **Database:** MongoDB + Mongoose with indexed lookups on `slug` and `uniqueToken`.
* **Media Storage:** OVH S3-Compatible Object Storage with server-side `sharp` image pipeline converting user uploads to optimized WebP.
* **Payments:** `PaymentProviderAdapter` supporting **Konnect** (TND local cards, E-Dinar, and International Visa/Mastercard) + **Partner/Activation Promo Codes** (and extensible to Stripe/LemonSqueezy if a foreign entity is used).

---

## 16. Database Model Proposal

Core Mongoose Collections:
1. **`users`**: `_id`, `email`, `passwordHash`, `fullName`, `phone`, `role` (`customer|partner|admin`), `preferredLocale`, `partnerCodeId`.
2. **`templates`**: `_id`, `slug`, `nameI18n`, `category`, `tier`, `isActive`, `manifest` (JSON schema defining envelope type, CSS variable defaults, font tokens, SVG assets, allowed sections, GSAP preset).
3. **`invitation_projects`**: `_id`, `userId`, `templateId`, `slug`, `status` (`draft|published|expired`), `planTier`, `languages`, `defaultLanguage`, `contentI18n`, `subEvents[]`, `audienceGroups[]`, `designOverrides`, `stats`, `expiresAt`.
4. **`guests`**: `_id`, `projectId`, `fullName`, `phone`, `audienceGroupCode`, `uniqueToken`, `maxAllowedPlusOnes`, `rsvpStatus`, `qrCodeToken`, `checkedIn`, `checkedInAt`.
5. **`rsvp_responses`**: `_id`, `projectId`, `guestId`, `guestName`, `guestPhone`, `status`, `adultsCount`, `childrenCount`, `attendingSubEventIds[]`, `message`, `submittedAt`.
6. **`orders`**: `_id`, `userId`, `projectId`, `planTier`, `addOns[]`, `amount`, `currency`, `gateway`, `gatewayPaymentId`, `status`, `paidAt`.

---

## 17. Security Considerations

* **RSVP Rate-Limiting & Anti-Spam:** IP rate-limiting on `POST /api/public/i/:slug/rsvp`, honeypot fields, and optional host setting to restrict RSVPs strictly to personalized guest tokens (`?inv=token`) or a 4-digit event PIN.
* **Default Search Privacy:** All `/i/:slug` guest pages emit `X-Robots-Tag: noindex, nofollow` by default so private family ceremonies are not indexed on Google.
* **Secure Media Uploads:** Pre-signed OVH S3 upload URLs or backend `sharp` sanitization stripping EXIF GPS data and enforcing strict MIME/size limits.
* **Webhook Payment Verification:** Only unlock invitations via cryptographic webhook verification from Konnect/payment gateway.

---

## 18. SEO Strategy

* Target high-intent bilingual/trilingual search clusters (`invitation mariage digitale tunisie`, `faire-part mariage numérique`, `carte invitation henna outiya`, `دعوة زفاف رقمية تونس`).
* Angular SSR pre-rendered category pages (`/templates/mariage`, `/templates/henna-outiya`, etc.) with `hreflang` (`fr-TN`, `fr-FR`, `ar-TN`, `en`) and `JSON-LD` Product schema.

---

## 19. Launch Strategy

1. **B2B2C Wedding Vendor Seeding:** Partner with 15–20 Tunisian wedding photographers, planners, and bridal boutiques using wholesale partner promo codes.
2. **Viral Guest Loop:** Every published invitation viewed by 300+ guests includes a subtle luxury footer link (*"Créé avec élégance sur Invitini"*), turning every wedding into a high-conversion referral channel.
3. **Targeted Reels/TikTok Ads:** 12-second mobile envelope unboxing videos targeting engaged diaspora couples in France/Germany/Canada (paying in EUR/CAD) and local couples in Tunisia (paying in TND).

---

## 20. Risks and Challenges

1. **Mobile Browser Audio Autoplay:** Solved by binding `audio.play()` directly to the Stage 1 "Tap Wax Seal to Open Envelope" user click event.
2. **Arabic RTL & Mixed Script Rendering:** Solved by logical CSS properties, `unicode-bidi: isolate`, curated Arabic fonts (*Amiri*, *Cairo*, *Aref Ruqaa*), and word-level (never character-split) GSAP text animations.
3. **Wedding Seasonality:** Mitigated by Engagement, Birthday, Baby/Thour, Eid, and Corporate event templates.
4. **Local Payment Friction:** Mitigated by supporting Konnect (CIB + E-Dinar + Intl Cards) alongside an instant Promo/Activation Code system for D17/Flouci/Partner cash sales.
