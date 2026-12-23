'use client';

import './globals.css';
import ErrorPage from './[locale]/error';

// Replaces the root layout when it is what crashed, so it brings its own document and styles.
export default function GlobalError(props: Readonly<{ error: Error; reset: () => void }>) {
  return (
    <html lang="fr">
      <body className="antialiased">
        <ErrorPage {...props} />
      </body>
    </html>
  );
}
