# Phase 2: Brand Identity, UI/UX Architecture & Template Engine Specification
**Project:** Invitini — Premium Digital Wedding & Event Invitation Platform  
**Phase:** Phase 2 (Branding, UI/UX & Data-Driven Rendering Spec)

---

## 1. Brand Identity & Art Direction

### 1.1 Brand Essence & Tone of Voice
* **Archetype:** *The Modern Couture Maison* — warm, editorial, culturally fluent (bridging Parisian/Mediterranean minimalism with Tunisian/Oriental heritage), never tech-cold or generic SaaS.
* **Multilingual Voice Guidelines:**
  * **French (`FR`):** Refined, hospitable, editorial (*« L'art d'annoncer vos plus beaux instants »*, *« Personnaliser ce faire-part »* rather than *« Utiliser ce template »*).
  * **Arabic (`AR`):** Poetic, dignified, modern standard Arabic with warm ceremonial phrasing (*« دعوة تليق بليلة العمر »*, *« صمّم دعوتك بأناقة »*).
  * **English (`EN`):** Timeless luxury stationery tone (*"Bespoke Digital Invitations & Effortless Guest Management"*).

### 1.2 Logo & Wax Seal Direction
* **Primary Wordmark:** `INVITINI` set in high-contrast serif capitals (*Playfair Display* or custom-kerned *Cormorant*) with subtle tracking (`0.14em`), paired with a minimal **Golden Wax Seal / Monogram Emblem** (`I` intertwined with an olive branch / jasmine petal motif, honoring Tunisian & Mediterranean heritage).
* **Signature UI Element:** The **Interactive Wax Seal** is both our brand mark and the core interaction trigger that guests tap to open every envelope.

---

## 2. Design System Tokens (Colors & Bilingual RTL/LTR Typography)

### 2.1 Platform Color Palette (CSS Custom Properties)

```css
:root {
  /* Surface Tokens (Warm Editorial Luxury) */
  --surface-ivory: #FAF8F4;         /* Primary page background */
  --surface-alabaster: #F3EFEA;     /* Secondary section / card background */
  --surface-champagne: #E8DDCE;     /* Borders, dividers, subtle badges */
  --surface-white: #FFFFFF;         /* Elevated cards & studio canvas */
  --surface-obsidian: #1C1A17;      /* Dark luxury footer & Royal tier preview */

  /* Brand & Metallic Accent Tokens */
  --brand-gold-primary: #B69A72;    /* Primary Warm Antique Gold */
  --brand-gold-deep: #967851;       /* Hover & active gold state (AA accessible) */
  --brand-gold-light: #DFC9A8;      /* Subtle highlights & wax seal rim */
  --brand-gold-gradient: linear-gradient(135deg, #C8AE85 0%, #9E8158 50%, #D8C29D 100%);

  /* Typography & Ink Tokens */
  --ink-charcoal: #292724;          /* Primary headings & body text */
  --ink-taupe: #6E675F;             /* Secondary descriptions & metadata */
  --ink-muted: #9E968C;             /* Placeholders & disabled states */

  /* Semantic Status Tokens (Softened to match luxury palette) */
  --status-confirmed-bg: #EBF3EE;
  --status-confirmed-ink: #2B6142;  /* Sage emerald for Confirmed RSVPs */
  --status-pending-bg: #FBF4E8;
  --status-pending-ink: #9C6B21;    /* Warm amber for Pending RSVPs */
  --status-declined-bg: #F9ECEC;
  --status-declined-ink: #9E3B3B;   /* Muted terracotta for Declined RSVPs */
}
```

### 2.2 Bilingual & RTL/LTR Typography Matrix

| Role | Latin (`FR` / `EN` / `DE`) | Arabic (`AR` — RTL) | CSS Rules & Guardrails |
| :--- | :--- | :--- | :--- |
| **Platform Headings** | `Playfair Display` (SemiBold 600 / Italic 400) | `Amiri` or `Noto Naskh Arabic` (Bold 700) | Never apply `letter-spacing` when `[dir="rtl"]` is active (breaks Arabic cursive connections). |
| **Platform UI & Controls** | `Plus Jakarta Sans` (400, 500, 600) | `Readex Pro` or `Cairo` (400, 500, 600) | Use logical properties (`margin-inline-start`, `text-align: start`) everywhere. |
| **Invitation Editorial Serif** | `Cormorant Garamond` (400, 600, Italic) | `Amiri` (400, 700) | Scale Arabic invitation body text by `1.12x` relative to Latin for equal visual legibility. |
| **Invitation Ceremonial / Script** | `Great Vibes` or `Cinzel Decorative` | `Aref Ruqaa` or `Reem Kufi` | Used strictly for Couple Names, Bismillah/Blessing headers, and Sub-event titles. |

---

## 3. Core Screen UI/UX Architecture & Wireframes

### 3.1 Public Landing Page (`/`)
* Hero section with live interactive mini-envelope on the right and clear value proposition + CTA (`Explorer les Modèles`, `Essayer en Direct`) on the left.
* Category filter pills (`Mariage`, `Henna & Outiya`, `Fiançailles`, `Anniversaire`, `Naissance & Thour`, `Corporate`).
* Featured template showcase cards with instant `[Aperçu interactif]` and `[Personnaliser]` buttons.
* 3-step visual walkthrough + Geo-aware Pricing comparison table (`Essentiel 49 TND / €19`, `Prestige 89 TND / €35`, `Royal 139 TND / €55`).

### 3.2 Hybrid Invitation Builder (`/studio/:projectId`)
* **Left Panel (420px Desktop / Bottom Sheet on Mobile):**
  * **Tab 1 (`⚡ Rapide - 3 min`):** Couple & Parents' family names, Blessing/Bismillah header selector, Multi-event schedule manager (Henna, Outiya, Wedding with Google Maps & Dress code), Music selector.
  * **Tab 2 (`🎨 Studio Visuel`):** Envelope & Wax Seal customizer (Classic Flap, Tunisian Studded Door, Floral Gatefold), Designer Color Palettes + custom token picker with contrast guardrails, Typography pairings & scale slider, Drag-and-drop Section Reordering & Visibility toggles.
* **Right Canvas:** Real-time mobile/desktop viewport simulator running `<inv-renderer>` with an Audience Group preview switcher (`Aperçu en tant que : [Famille Proche ▾ | Amis Soirée ▾]`) and Language switcher (`[FR | عربي]`).

### 3.3 The 3-Stage Digital Invitation Guest Experience (`/i/:slug`)
1. **Stage 1 (Sealed Envelope / Gate):** Personalized guest greeting (*"Cher(e) [Nom]"*) + shimmering golden monogram wax seal.
2. **Stage 2 (Unboxing & Audio Start):** Tapping the wax seal triggers the 60fps GSAP envelope opening timeline AND synchronously starts the background music (`audio.play()`).
3. **Stage 3 (Interactive Mini-Website):** Floating `[FR | عربي]` pill and `[🔊/🔇]` audio toggle, Couple Hero, Live Countdown, Sub-Events filtered by the guest's Audience Group (with 1-click Google Maps / Waze and Add-to-Calendar), and Smart RSVP form.

---

## 4. Data-Driven Template Engine JSON Schema

Every template is stored in MongoDB as a declarative `TemplateManifest` JSON object (defining `envelope`, `themeTokens`, `colorPalettes`, `typography`, `ornaments`, `defaultSectionOrder`, and `defaultAudioUrl`). Adding new templates requires zero Angular code changes.
