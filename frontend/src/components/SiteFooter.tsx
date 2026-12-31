import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, MessageCircle, Instagram, Mail, ArrowUpRight } from 'lucide-react';
import { useI18nCurrency } from '../context/I18nCurrencyContext';

export const SiteFooter: React.FC = () => {
  const { locale, isRtl } = useI18nCurrency();

  const copy = {
    tagline:
      locale === 'ar'
        ? 'دار الدعوات الرقمية الفاخرة لحفلات الزفاف والسهرات في تونس والعالم.'
        : locale === 'en'
          ? 'Bespoke digital stationery house for weddings and celebrations in Tunisia & worldwide.'
          : 'Maison de papeterie digitale haute-couture pour mariages et célébrations en Tunisie & à l’international.',
    col1: locale === 'ar' ? 'الاستكشاف' : locale === 'en' ? 'Explore' : 'Explorer',
    col2: locale === 'ar' ? 'المنصة' : locale === 'en' ? 'Platform' : 'Plateforme',
    col3: locale === 'ar' ? 'الكونسيرجيري والدفع' : locale === 'en' ? 'Concierge & Trust' : 'Conciergerie & Confiance',
    rights:
      locale === 'ar'
        ? '© 2026 EVINORA. جميع الحقوق محفوظة.'
        : '© 2026 EVINORA — Maison de Papeterie Digitale. Tous droits réservés.',
  };

  return (
    <footer className="evinora-footer" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="container">
        <div className="footer-grid">
          {/* Brand Column */}
          <div>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.7rem',
                textDecoration: 'none',
                color: '#FAF8F4',
                marginBottom: '1rem',
              }}
            >
              <span className="brand-seal-mark">E</span>
              <span className="brand-wordmark" style={{ color: '#FAF8F4' }}>
                EVINORA
              </span>
            </Link>
            <p
              style={{
                fontSize: '0.88rem',
                color: '#B9B1A5',
                lineHeight: 1.7,
                maxWidth: '330px',
                marginBottom: '1.35rem',
              }}
            >
              {copy.tagline}
            </p>
            <div style={{ display: 'flex', gap: '0.65rem' }}>
              <a
                href="https://wa.me/21620000000"
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp EVINORA"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid rgba(213, 188, 147, 0.35)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#DFC9A8',
                  textDecoration: 'none',
                }}
              >
                <MessageCircle size={16} />
              </a>
              <a
                href="#collection"
                aria-label="Instagram EVINORA"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid rgba(213, 188, 147, 0.35)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#DFC9A8',
                  textDecoration: 'none',
                }}
              >
                <Instagram size={16} />
              </a>
              <a
                href="mailto:conciergerie@evinora.tn"
                aria-label="Email EVINORA"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid rgba(213, 188, 147, 0.35)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#DFC9A8',
                  textDecoration: 'none',
                }}
              >
                <Mail size={16} />
              </a>
            </div>
          </div>

          {/* Explore Links */}
          <div>
            <h4
              style={{
                fontFamily: isRtl ? 'var(--font-ui-rtl)' : "'Cinzel', serif",
                fontSize: '0.78rem',
                letterSpacing: isRtl ? 0 : '0.16em',
                textTransform: 'uppercase',
                color: '#DFC9A8',
                marginBottom: '1rem',
              }}
            >
              {copy.col1}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <a href="/#collection" className="footer-link">
                {locale === 'ar' ? 'مجموعة التصاميم' : locale === 'en' ? 'Template Collection' : 'Collection Haute-Couture'}
              </a>
              <a href="/#comment-ca-marche" className="footer-link">
                {locale === 'ar' ? 'كيف تعمل المنصة' : locale === 'en' ? 'How It Works' : 'Comment ça marche'}
              </a>
              <a href="/#tarifs" className="footer-link">
                {locale === 'ar' ? 'الباقات والأسعار' : locale === 'en' ? 'Pricing Plans' : 'Tarifs sans abonnement'}
              </a>
              <a href="/#faq" className="footer-link">
                {locale === 'ar' ? 'الأسئلة الشائعة' : 'Questions fréquentes'}
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h4
              style={{
                fontFamily: isRtl ? 'var(--font-ui-rtl)' : "'Cinzel', serif",
                fontSize: '0.78rem',
                letterSpacing: isRtl ? 0 : '0.16em',
                textTransform: 'uppercase',
                color: '#DFC9A8',
                marginBottom: '1rem',
              }}
            >
              {copy.col2}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <Link to="/studio/yasmine-et-mehdi" className="footer-link">
                {locale === 'ar' ? 'استوديو التصميم' : locale === 'en' ? 'Hybrid Studio' : 'Studio Hybride'}
              </Link>
              <Link to="/i/yasmine-et-mehdi" className="footer-link">
                {locale === 'ar' ? 'معاينة دعوة حية' : locale === 'en' ? 'Live Demo Invite' : 'Démo Invitation Live'}
              </Link>
              <Link to="/app/dashboard" className="footer-link">
                {locale === 'ar' ? 'لوحة متابعة الحضور' : locale === 'en' ? 'Host RSVP Dashboard' : 'Espace Mariés & RSVP'}
              </Link>
              <Link
                to="/admin/templates"
                className="footer-link"
                style={{ opacity: 0.65, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                {locale === 'ar' ? 'إدارة القوالب' : 'Atelier Admin'}
                <ArrowUpRight size={12} />
              </Link>
            </div>
          </div>

          {/* Concierge & Payment Trust */}
          <div>
            <h4
              style={{
                fontFamily: isRtl ? 'var(--font-ui-rtl)' : "'Cinzel', serif",
                fontSize: '0.78rem',
                letterSpacing: isRtl ? 0 : '0.16em',
                textTransform: 'uppercase',
                color: '#DFC9A8',
                marginBottom: '1rem',
              }}
            >
              {copy.col3}
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', fontSize: '0.84rem', color: '#B9B1A5' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldCheck size={15} color="#DFC9A8" />
                {locale === 'ar' ? 'دفع آمن عبر Konnect و D17' : 'Paiement sécurisé Konnect, D17 & Flouci'}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lock size={15} color="#DFC9A8" />
                {locale === 'ar' ? 'بطاقات دولية Visa & Mastercard' : 'Cartes internationales Visa & Mastercard'}
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.35rem' }}>
                {['Konnect TND', 'D17', 'Visa', 'Mastercard', 'SSL 256-bit'].map((badge) => (
                  <span
                    key={badge}
                    style={{
                      padding: '0.24rem 0.6rem',
                      borderRadius: '6px',
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      border: '1px solid rgba(232, 221, 206, 0.2)',
                      background: 'rgba(255, 255, 255, 0.04)',
                      color: '#DFC9A8',
                    }}
                  >
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div
          style={{
            paddingTop: '1.65rem',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            fontSize: '0.78rem',
            color: '#8D857B',
          }}
        >
          <span>{copy.rights}</span>
          <span>
            {locale === 'ar'
              ? 'صُنع بشغف في تونس • للعرسان في كل مكان'
              : 'Façonné avec exigence à Tunis • Pour les couples d’ici et d’ailleurs'}
          </span>
        </div>
      </div>
    </footer>
  );
};
