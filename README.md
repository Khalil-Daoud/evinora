# EVINORA — Premium Digital Wedding & Event Invitation Platform

Plateforme SaaS internationale et tunisienne de création de faire-part digitaux interactifs (ouverture d'enveloppe scellée à la cire / porte cloutée de Sidi Bou Saïd, musique, bascule bilingue **FR / عربي / EN**, gestion **Multi-Événements Henné + Outiya + Mariage** avec filtrage par groupe d'invités, et suivi RSVP sur WhatsApp).

## Structure du Projet

- [`docs/PRD.md`](./docs/PRD.md) — **Phase 1 : Product Requirements Document (PRD)** complet.
- [`docs/BRAND_AND_UI_UX.md`](./docs/BRAND_AND_UI_UX.md) — **Phase 2 : Identité de Marque, Design System RTL/LTR, Wireframes & Spécification JSON**.
- [`shared/models/invitation.models.ts`](./shared/models/invitation.models.ts) — Contrats TypeScript partagés (`TemplateManifest`, `InvitationProject`, `SubEventItem`, `AudienceGroup`).
- [`backend/`](./backend) — API Modulaire **Node.js + Express + TypeScript + Mongoose** (avec bascule automatique vers le dépôt en mémoire pré-rempli si MongoDB n'est pas démarré).
- [`frontend/`](./frontend) — Application **React 18 + Vite + TypeScript + Framer Motion + Lucide Icons** avec Design System Haute-Couture, Studio Hybride (Mode 1 Rapide & Mode 2 Studio Visuel), Moteur de rendu 3D `<InvitationRenderer />`, Espace Mariés et Backoffice Admin JSON.

## Démarrage Rapide (Développement)

### 1. Démarrer l'API Backend (`http://localhost:3000`)
```powershell
cd backend
npm install
npm run dev
```

### 2. Démarrer le Frontend React + Vite (`http://localhost:4200`)
```powershell
cd frontend
npm install
npm run dev
```
