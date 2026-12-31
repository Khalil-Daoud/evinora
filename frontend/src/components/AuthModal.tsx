import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Lock, Mail, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalReason, closeAuthModal, login, register } = useAuth();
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

  return (
    <AnimatePresence>
      {authModalOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeAuthModal}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 160,
            background: 'rgba(15, 31, 61, 0.72)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '430px',
              background: 'var(--surface-white)',
              borderRadius: '22px',
              border: '1px solid var(--surface-champagne)',
              boxShadow: '0 32px 72px rgba(15, 31, 61, 0.34)',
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

            <div style={{ textAlign: 'center', marginBottom: '1.35rem' }}>
              <span className="brand-seal-mark" style={{ marginBottom: '0.6rem' }}>
                E
              </span>
              <h2 className="serif-title" style={{ fontSize: '1.65rem', marginBottom: '0.35rem' }}>
                {mode === 'register' ? 'Créez votre espace EVINORA' : 'Bon retour sur EVINORA'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--ink-taupe)' }}>
                {authModalReason ||
                  'Sauvegardez votre faire-part, obtenez votre lien unique et suivez vos RSVP en direct.'}
              </p>
            </div>

            {/* Segmented Mode Toggle */}
            <div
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
                Créer un compte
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
                Se connecter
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
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
            >
              {mode === 'register' && (
                <div>
                  <label className="form-label">Votre Nom &amp; Prénom</label>
                  <div style={{ position: 'relative' }}>
                    <UserIcon
                      size={15}
                      color="#7F92AE"
                      style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                    />
                    <input
                      className="form-control"
                      style={{ paddingLeft: '2.2rem' }}
                      required
                      placeholder="Ex: Amal & Youssef"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="form-label">Adresse Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail
                    size={15}
                    color="#7F92AE"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="email"
                    className="form-control"
                    style={{ paddingLeft: '2.2rem' }}
                    required
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Mot de passe (min. 6 caractères)</label>
                <div style={{ position: 'relative' }}>
                  <Lock
                    size={15}
                    color="#7F92AE"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="password"
                    className="form-control"
                    style={{ paddingLeft: '2.2rem' }}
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
                  ? 'Connexion en cours...'
                  : mode === 'register'
                    ? 'Créer mon compte gratuit'
                    : 'Se connecter'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
