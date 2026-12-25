'use client';

// Replaces the whole page when the root layout itself crashes: no translations or styles are loaded.
export default function GlobalError({ reset }: Readonly<{ reset: () => void }>) {
  return (
    <html lang="fr">
      <body style={{ fontFamily: 'sans-serif', textAlign: 'center', padding: '4rem 1rem' }}>
        <h1>Une erreur est survenue · Something went wrong</h1>
        <button type="button" onClick={reset} style={{ padding: '0.5rem 1rem' }}>
          Réessayer · Retry
        </button>
      </body>
    </html>
  );
}
