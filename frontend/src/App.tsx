import React, { Suspense, lazy, useState } from 'react';
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Palette,
  Mail,
  BarChart3,
  Sparkles,
  Menu,
  X,
  MessageCircle,
  ArrowRight,
  User,
  LogOut,
} from 'lucide-react';
import {
  SupportedLocale,
  SupportedCurrency,
} from '../../shared/models/invitation.models';
import { useI18nCurrency } from './context/I18nCurrencyContext';
import { useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { AuthModal } from './components/AuthModal';
import { LandingMarketplace } from './pages/LandingMarketplace';

// Route-level Code Splitting for secondary pages (Home `/` loads eagerly with zero spinner waterfall)
const HybridStudio = lazy(() =>
  import('./pages/HybridStudio').then((m) => ({ default: m.HybridStudio }))
);
const PublicInvitationPage = lazy(() =>
  import('./pages/PublicInvitationPage').then((m) => ({ default: m.PublicInvitationPage }))
);
const CustomerDashboard = lazy(() =>
  import('./pages/CustomerDashboard').then((m) => ({ default: m.CustomerDashboard }))
);
const AdminTemplates = lazy(() =>
  import('./pages/AdminTemplates').then((m) => ({ default: m.AdminTemplates }))
);

const locales: SupportedLocale[] = ['fr', 'ar', 'en'];
const currencies: SupportedCurrency[] = ['TND', 'EUR', 'USD', 'CAD'];

const PageFallback: React.FC = () => (
  <div
    style={{
      minHeight: '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--brand-gold-deep)',
      fontFamily: 'var(--font-heading-ltr)',
      fontSize: '1.05rem',
      letterSpacing: '0.14em',
    }}
  >
    EVINORA…
  </div>
);

export const App: React.FC = () => {
  const { locale, currency, isRtl, setLocale, setCurrency, ui } = useI18nCurrency();
  const { user, openAuthModal, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isGuestInviteRoute = location.pathname.startsWith('/i/');
  const isStudioRoute = location.pathname.startsWith('/studio/');

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {!isGuestInviteRoute && (
        <header className="platform-navbar">
          <div className="container nav-inner">
            <Link to="/" className="brand-logo" onClick={() => setMobileMenuOpen(false)}>
              <span className="brand-seal-mark">E</span>
              <span className="brand-wordmark">EVINORA</span>
            </Link>

            <nav className="nav-links" aria-label="Navigation principale">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
              >
                <Sparkles size={14} strokeWidth={1.6} />
                {ui('nav_templates')}
              </NavLink>
              <NavLink
                to="/studio/yasmine-et-mehdi"
                className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
              >
                <Palette size={14} strokeWidth={1.6} />
                {ui('nav_studio')}
              </NavLink>
              <NavLink
                to="/i/yasmine-et-mehdi"
                className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
              >
                <Mail size={14} strokeWidth={1.6} />
                {ui('nav_demo_invite')}
              </NavLink>
              {user && (
                <NavLink
                  to="/app/dashboard"
                  className={({ isActive }) => `nav-link-item ${isActive ? 'active' : ''}`}
                >
                  <BarChart3 size={14} strokeWidth={1.6} />
                  {ui('nav_dashboard')}
                </NavLink>
              )}
            </nav>

            <div className="nav-controls">
              <div className="locale-switcher">
                {locales.map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={`loc-btn ${locale === l ? 'active' : ''}`}
                    onClick={() => setLocale(l)}
                  >
                    {l === 'ar' ? 'عربي' : l.toUpperCase()}
                  </button>
                ))}
              </div>

              <select
                className="currency-select currency-select-nav"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                aria-label="Devise"
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              {user ? (
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                  <Link
                    to="/app/dashboard"
                    className="btn btn-outline btn-sm nav-cta-desktop"
                    style={{ paddingInline: '0.85rem' }}
                  >
                    <User size={13} />
                    {user.fullName.split(' ')[0]}
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    title="Se déconnecter"
                    className="nav-cta-desktop"
                    style={{
                      width: '34px',
                      height: '34px',
                      borderRadius: '50%',
                      border: '1px solid var(--surface-champagne)',
                      background: 'var(--surface-white)',
                      color: 'var(--ink-taupe)',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                    }}
                  >
                    <LogOut size={14} />
                  </button>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="btn btn-outline btn-sm nav-cta-desktop"
                    style={{ paddingInline: '0.9rem' }}
                  >
                    <User size={13} />
                    {locale === 'ar' ? 'دخول' : locale === 'en' ? 'Sign In' : 'Connexion'}
                  </button>
                  <Link
                    to="/studio/yasmine-et-mehdi?template=emeraude-velours-royal"
                    className="btn btn-primary btn-sm nav-cta-desktop"
                  >
                    {locale === 'ar' ? 'صمّم دعوتك' : locale === 'en' ? 'Create Invite' : 'Créer'}
                    <ArrowRight size={13} />
                  </Link>
                </>
              )}

              {/* Visible Mobile Login / Account Button */}
              {user ? (
                <Link
                  to="/app/dashboard"
                  className="mobile-menu-btn"
                  aria-label="Mon espace"
                  style={{
                    width: 'auto',
                    paddingInline: '0.68rem',
                    gap: '0.35rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                    color: 'var(--ink-charcoal)',
                  }}
                >
                  <User size={14} />
                  <span>{user.fullName.split(' ')[0]}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  className="mobile-menu-btn"
                  onClick={() => openAuthModal()}
                  aria-label="Connexion"
                  style={{
                    width: 'auto',
                    paddingInline: '0.72rem',
                    gap: '0.35rem',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    borderColor: 'var(--brand-gold-primary)',
                  }}
                >
                  <User size={14} />
                  <span>{locale === 'ar' ? 'دخول' : 'Connexion'}</span>
                </button>
              )}

              <button
                type="button"
                className="mobile-menu-btn"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Ouvrir le menu"
              >
                <Menu size={19} />
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              className="mobile-drawer-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              className="mobile-drawer"
              dir={isRtl ? 'rtl' : 'ltr'}
              initial={{ x: isRtl ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '-100%' : '100%' }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span className="brand-logo">
                  <span className="brand-seal-mark">E</span>
                  <span className="brand-wordmark">EVINORA</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    border: '1px solid var(--surface-champagne)',
                    background: 'var(--surface-white)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                  aria-label="Fermer le menu"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="hairline-divider" style={{ width: '100%', margin: '0.2rem 0' }} />

              <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
                {[
                  { to: '/', label: ui('nav_templates'), icon: <Sparkles size={16} /> },
                  { to: '/studio/yasmine-et-mehdi', label: ui('nav_studio'), icon: <Palette size={16} /> },
                  { to: '/i/yasmine-et-mehdi', label: ui('nav_demo_invite'), icon: <Mail size={16} /> },
                  ...(user
                    ? [{ to: '/app/dashboard', label: ui('nav_dashboard'), icon: <BarChart3 size={16} /> }]
                    : []),
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    style={({ isActive }) => ({
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.85rem 1rem',
                      borderRadius: '12px',
                      textDecoration: 'none',
                      fontWeight: 600,
                      fontSize: '0.95rem',
                      background: isActive ? 'var(--surface-alabaster)' : 'transparent',
                      color: isActive ? 'var(--brand-gold-deep)' : 'var(--ink-charcoal)',
                      border: isActive ? '1px solid var(--surface-champagne)' : '1px solid transparent',
                    })}
                  >
                    {item.icon}
                    {item.label}
                  </NavLink>
                ))}
              </nav>

              {/* Mobile Language & Currency Settings (Discreet inside Drawer, not crowding top bar) */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                  padding: '0.7rem 0.85rem',
                  borderRadius: '12px',
                  background: 'var(--surface-alabaster)',
                  border: '1px solid var(--surface-champagne)',
                }}
              >
                <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                  {locales.map((l) => (
                    <button
                      key={`mob-loc-${l}`}
                      type="button"
                      className={`loc-btn ${locale === l ? 'active' : ''}`}
                      onClick={() => setLocale(l)}
                    >
                      {l === 'ar' ? 'عربي' : l.toUpperCase()}
                    </button>
                  ))}
                </div>
                <select
                  className="currency-select"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as SupportedCurrency)}
                  aria-label="Devise mobile"
                >
                  {currencies.map((c) => (
                    <option key={`mob-cur-${c}`} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                {user ? (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ width: '100%' }}
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                  >
                    <LogOut size={15} />
                    Se déconnecter ({user.fullName.split(' ')[0]})
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openAuthModal();
                    }}
                  >
                    <User size={15} />
                    {locale === 'ar' ? 'تسجيل الدخول / حساب جديد' : 'Connexion / Créer un compte'}
                  </button>
                )}

                <Link
                  to="/studio/yasmine-et-mehdi?template=emeraude-velours-royal"
                  className="btn btn-gold"
                  style={{ width: '100%' }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <Sparkles size={15} />
                  {ui('cta_try_studio')}
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main style={{ flex: 1 }}>
        <ErrorBoundary>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<LandingMarketplace />} />
              <Route path="/studio/:slug" element={<HybridStudio />} />
              <Route path="/i/:slug" element={<PublicInvitationPage />} />
              <Route path="/app/dashboard" element={<CustomerDashboard />} />
              <Route path="/admin/templates" element={<AdminTemplates />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>

      {!isGuestInviteRoute && !isStudioRoute && <SiteFooter />}
      <AuthModal />

      {/* Discreet Luxury WhatsApp Concierge Pill */}
      {!isGuestInviteRoute && !isStudioRoute && (
        <a
          href="https://wa.me/21620000000?text=Bonjour%20EVINORA%2C%20je%20souhaite%20cr%C3%A9er%20mon%20invitation%20digitale"
          target="_blank"
          rel="noreferrer"
          className="whatsapp-concierge"
          aria-label="Conciergerie WhatsApp EVINORA"
        >
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#4ADE80',
              boxShadow: '0 0 0 3px rgba(74, 222, 128, 0.25)',
            }}
          />
          <MessageCircle size={16} color="#DFC9A8" />
          <span className="whatsapp-concierge-text">
            {locale === 'ar'
              ? 'مساعدة واتساب'
              : locale === 'en'
                ? 'WhatsApp Concierge'
                : 'Conciergerie WhatsApp'}
          </span>
        </a>
      )}
    </div>
  );
};
