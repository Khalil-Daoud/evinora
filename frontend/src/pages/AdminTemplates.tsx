import React, { useState, useEffect } from 'react';
import { Plus, Save, Upload } from 'lucide-react';
import { TemplateManifest } from '../../../shared/models/invitation.models';
import { invitiniApi } from '../services/api';

export const AdminTemplates: React.FC = () => {
  const [templates, setTemplates] = useState<TemplateManifest[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('');
  const [jsonText, setJsonText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    invitiniApi.getTemplates().then((list) => {
      setTemplates(list);
      if (list.length > 0) {
        setSelectedSlug(list[0].slug);
        setJsonText(JSON.stringify(list[0], null, 2));
      }
    });
  }, []);

  const handleSelect = (tpl: TemplateManifest) => {
    setSelectedSlug(tpl.slug);
    setJsonText(JSON.stringify(tpl, null, 2));
    setStatusMessage('');
  };

  const handleCreateNew = () => {
    const base = templates[0];
    if (!base) return;
    const clone: TemplateManifest = {
      ...structuredClone(base),
      _id: undefined,
      slug: 'jasmine-palace-' + Math.floor(100 + Math.random() * 899),
      nameI18n: {
        fr: 'Palais du Jasmin Royal',
        ar: 'قصر الياسمين الملكي',
        en: 'Royal Jasmine Palace',
      },
    };
    setSelectedSlug(clone.slug);
    setJsonText(JSON.stringify(clone, null, 2));
    setStatusMessage('Nouveau manifest JSON prêt à être publié.');
  };

  const handlePublish = async () => {
    try {
      const parsed: TemplateManifest = JSON.parse(jsonText);
      const saved = await invitiniApi.upsertTemplateManifest(parsed);
      const refreshed = await invitiniApi.getTemplates();
      setTemplates([...refreshed]);
      setSelectedSlug(saved.slug);
      setStatusMessage(
        `✓ Modèle "${saved.nameI18n.fr}" publié avec succès dans le catalogue sans recompilation !`
      );
    } catch (e: any) {
      setStatusMessage('Erreur JSON : ' + e.message);
    }
  };

  const handleAdminThumbnailUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 900;
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const dataUrl = canvas.toDataURL('image/webp', 0.85);
          try {
            const parsed: TemplateManifest = JSON.parse(jsonText);
            parsed.thumbnailUrl = dataUrl;
            setJsonText(JSON.stringify(parsed, null, 2));
            setStatusMessage('✓ Image du modèle chargée ! Cliquez sur "Publier dans le Catalogue" pour sauvegarder.');
          } catch {
            setStatusMessage('Erreur lors de la mise à jour du JSON avec la nouvelle image.');
          }
        }
      };
      if (typeof ev.target?.result === 'string') {
        img.src = ev.target.result;
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          marginBottom: '2rem',
        }}
      >
        <div>
          <span className="gold-badge">BACKOFFICE ADMINISTRATEUR • MOTEUR DATA-DRIVEN</span>
          <h1 className="serif-title" style={{ marginTop: '0.4rem' }}>
            Gestionnaire de Modèles sans Code (JSON Manifest)
          </h1>
          <p
            style={{
              fontSize: '0.9rem',
              color: 'var(--ink-taupe)',
              maxWidth: '720px',
              marginTop: '0.3rem',
            }}
          >
            Chaque modèle Evinora est défini par un manifest JSON déclaratif. Ajoutez ou modifiez un modèle en temps réel sans toucher au code React.
          </p>
        </div>
        <button type="button" className="btn btn-gold" onClick={handleCreateNew}>
          <Plus size={16} /> Créer un Nouveau Modèle JSON
        </button>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '370px 1fr',
          gap: '1.5rem',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {templates.map((tpl) => (
            <div
              key={tpl.slug}
              onClick={() => handleSelect(tpl)}
              style={{
                display: 'flex',
                gap: '0.85rem',
                padding: '0.85rem',
                borderRadius: '12px',
                background: 'var(--surface-white)',
                border:
                  selectedSlug === tpl.slug
                    ? '2px solid var(--brand-gold-primary)'
                    : '1px solid var(--surface-champagne)',
                cursor: 'pointer',
              }}
            >
              <img
                src={tpl.thumbnailUrl}
                alt={tpl.nameI18n.fr}
                style={{
                  width: '72px',
                  height: '72px',
                  borderRadius: '8px',
                  objectFit: 'cover',
                }}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.18rem' }}>
                <strong>{tpl.nameI18n.fr}</strong>
                <span style={{ fontSize: '0.82rem', color: 'var(--ink-taupe)' }}>
                  {tpl.nameI18n.ar}
                </span>
                <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.2rem' }}>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.45rem',
                      borderRadius: '4px',
                      background: 'var(--surface-alabaster)',
                    }}
                  >
                    {tpl.category}
                  </span>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      padding: '0.15rem 0.45rem',
                      borderRadius: '4px',
                      background: 'var(--surface-alabaster)',
                    }}
                  >
                    {tpl.tier.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          style={{
            background: 'var(--surface-white)',
            border: '1px solid var(--surface-champagne)',
            borderRadius: '16px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.85rem',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
            <strong>
              Manifest JSON du Modèle : <code>{selectedSlug}</code>
            </strong>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Choisir une Image d’Aperçu
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAdminThumbnailUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <button type="button" className="btn btn-primary btn-sm" onClick={handlePublish}>
                <Save size={14} /> Publier dans le Catalogue
              </button>
            </div>
          </div>
          {statusMessage && (
            <div
              style={{
                padding: '0.6rem 0.9rem',
                borderRadius: '8px',
                background: 'var(--status-confirmed-bg)',
                color: 'var(--status-confirmed-ink)',
                fontSize: '0.84rem',
                fontWeight: 600,
              }}
            >
              {statusMessage}
            </div>
          )}
          <textarea
            rows={26}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            style={{
              width: '100%',
              fontFamily: 'Consolas, Monaco, monospace',
              fontSize: '0.82rem',
              padding: '1rem',
              borderRadius: '10px',
              background: '#1C1A17',
              color: '#E8DDCE',
              border: '1px solid var(--brand-gold-primary)',
              lineHeight: 1.45,
            }}
          />
        </div>
      </div>
    </div>
  );
};
