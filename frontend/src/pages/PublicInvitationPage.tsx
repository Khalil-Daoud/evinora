import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { invitiniApi, ProjectBundleResponse } from '../services/api';
import { InvitationRenderer } from '../components/InvitationRenderer';

export const PublicInvitationPage: React.FC = () => {
  const { slug = 'yasmine-et-mehdi' } = useParams();
  const [searchParams] = useSearchParams();
  const [bundle, setBundle] = useState<ProjectBundleResponse | null>(null);

  useEffect(() => {
    const g = searchParams.get('g') || undefined;
    const inv = searchParams.get('inv') || undefined;
    invitiniApi.getProjectBundle(slug, { g, inv }).then(setBundle);
  }, [slug, searchParams]);

  if (!bundle) return null;

  return (
    <div
      style={{
        minHeight: '100dvh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {bundle.project.status === 'draft' && (
        <div
          style={{
            background: '#0F1F3D',
            color: '#E8D4B0',
            textAlign: 'center',
            padding: '0.5rem 1rem',
            fontSize: '0.76rem',
            fontWeight: 600,
            letterSpacing: '0.04em',
            borderBottom: '1px solid rgba(194, 162, 110, 0.45)',
          }}
        >
          APERÇU BROUILLON EVINORA — Activez votre forfait dans le Studio pour retirer ce bandeau avant l’envoi à vos invités.
        </div>
      )}
      <InvitationRenderer
        project={bundle.project}
        template={bundle.template}
        guest={bundle.guest}
        activeGroupCode={bundle.activeGroupCode}
        initialWishes={bundle.recentWishes}
      />
    </div>
  );
};
