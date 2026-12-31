import React from 'react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Erreur inattendue' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '60vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <h2 className="serif-title" style={{ marginBottom: '0.6rem' }}>
            Une erreur s’est produite
          </h2>
          <p style={{ color: 'var(--ink-taupe)', marginBottom: '1.2rem', maxWidth: '420px' }}>
            {this.state.errorMessage}
          </p>
          <button
            type="button"
            className="btn btn-gold"
            onClick={() => {
              this.setState({ hasError: false, errorMessage: '' });
              window.location.href = '/';
            }}
          >
            Revenir à l’accueil
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
