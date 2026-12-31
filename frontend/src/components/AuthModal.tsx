import React, { useState } from 'react';
import { X, Sparkles, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useI18nCurrency } from '../context/I18nCurrencyContext';
import { EvinoraIcon } from './EvinoraLogo';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalReason, closeAuthModal, login, register } = useAuth();
  const { locale, isRtl } = useI18nCurrency();
  const L = (fr: string, ar: string, en: string) =>
    locale === 'ar' ? ar : locale === 'en' ? en : fr;
  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'register') {
        await register(fullName, email, password);
      } else {
        await login(email, password);
      }
      setPassword('');
    } catch (err: any) {
      setError(err.message || 'Une erreur est survenue.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!authModalOpen) return null;

  return (
    <div
      onClick={closeAuthModal}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 160,
        background: 'rgba(15, 31, 61, 0.62)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '430px',
          background: 'var(--surface-white)',
          borderRadius: '22px',
          border: '1px solid var(--surface-champagne)',
          boxShadow: '0 24px 60px rgba(15, 31, 61, 0.28)',
          padding: '2rem 1.85rem',
          position: 'relative',
        }}
      >
            <button
              type="button"
              onClick={closeAuthModal}
              aria-label="Fermer"
              style={{
                position: 'absolute',
                top: '1.1rem',
                insetInlineEnd: '1.1rem',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '1px solid var(--surface-champagne)',
                background: 'var(--surface-ivory)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>

            <div dir={isRtl ? 'rtl' : 'ltr'} style={{ textAlign: 'center', marginBottom: '1.35rem' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
                <EvinoraIcon size={48} />
              </div>
              <h2 className="serif-title" style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>
                {mode === 'register'
                  ? L('Créez votre espace EVINORA', 'أنشئ مساحتك في EVINORA', 'Create your EVINORA space')
                  : L('Bon retour sur EVINORA', 'مرحباً بعودتك إلى EVINORA', 'Welcome back to EVINORA')}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-taupe)' }}>
                {authModalReason ||
                  L(
                    'Sauvegardez votre faire-part, obtenez votre lien unique et suivez vos RSVP en direct.',
                    'احفظ دعوتك الرقمية، احصل على رابطك الخاص وتابع تأكيدات الحضور مباشرة.',
                    'Save your invitation, get your unique link, and track guest RSVPs live.'
                  )}
              </p>
            </div>

            {/* Segmented Mode Toggle */}
            <div
              dir={isRtl ? 'rtl' : 'ltr'}
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.3rem',
                padding: '0.25rem',
                borderRadius: '999px',
                background: 'var(--surface-alabaster)',
                border: '1px solid var(--surface-champagne)',
                marginBottom: '1.25rem',
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.45rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: mode === 'register' ? 'var(--ink-charcoal)' : 'transparent',
                  color: mode === 'register' ? '#FAF8F4' : 'var(--ink-taupe)',
                }}
              >
                {L('Créer un compte', 'إنشاء حساب', 'Sign Up')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                style={{
                  border: 'none',
                  borderRadius: '999px',
                  padding: '0.45rem',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                  background: mode === 'login' ? 'var(--ink-charcoal)' : 'transparent',
                  color: mode === 'login' ? '#FAF8F4' : 'var(--ink-taupe)',
                }}
              >
                {L('Se connecter', 'تسجيل الدخول', 'Sign In')}
              </button>
            </div>

            {error && (
              <div
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '10px',
                  background: 'var(--status-declined-bg)',
                  color: 'var(--status-declined-ink)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  marginBottom: '1rem',
                }}
              >
                {error}
              </div>
            )}

            <form
              dir={isRtl ? 'rtl' : 'ltr'}
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
            >
              {mode === 'register' && (
                <div>
                  <label className="form-label">
                    {L('Votre Nom & Prénom', 'الاسم واللقب', 'Full Name')}
                  </label>
                  <div style={{ position: 'relative' }}>
                    <UserIcon
                      size={15}
                      color="#7F92AE"
                      style={{ position: 'absolute', insetInlineStart: '12px', top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      className="form-control"
                      style={{ paddingInlineStart: '2.2rem' }}
                      required
                      placeholder={L('Ex: Amal & Youssef', 'مثال: أمل ويوسف', 'e.g. Amal & Youssef')}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="form-label">
                  {L('Adresse Email', 'البريد الإلكتروني', 'Email Address')}
                </label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={15}
                    color="#7F92AE"
                    style={{ position: 'absolute', insetInlineStart: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="email"
                    className="form-control"
                    style={{ paddingInlineStart: '2.2rem' }}
                    required
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">
                  {L('Mot de passe (min. 6 caractères)', 'كلمة المرور (6 أحرف على الأقل)', 'Password (min. 6 chars)')}
                </label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={15}
                    color="#7F92AE"
                    style={{ position: 'absolute', insetInlineStart: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="password"
                    className="form-control"
                    style={{ paddingInlineStart: '2.2rem' }}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn btn-gold"
                style={{ width: '100%', marginTop: '0.35rem' }}
              >
                <Sparkles size={15} />
                {submitting
                  ? L('Connexion en cours...', 'جارٍ تسجيل الدخول...', 'Signing in...')
                  : mode === 'register'
                    ? L('Créer mon compte gratuit', 'إنشاء حسابي المجاني', 'Create Free Account')
                    : L('Se connecter', 'تسجيل الدخول', 'Sign In')}
              </button>
            </form>
      </div>
    </div>
  );
};
