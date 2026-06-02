import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 bg-cream">
      <div className="text-center">
        <p className="font-display text-8xl font-bold text-ink-200 mb-4">404</p>
        <h1 className="font-display text-2xl text-ink-800 font-semibold mb-3">Page not found</h1>
        <p className="font-sans text-ink-500 mb-8 max-w-sm mx-auto">
          The page you're looking for doesn't exist, or it may have been moved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/" className="btn-primary">Go Home</Link>
          <button onClick={() => window.history.back()} className="btn-secondary">Go Back</button>
        </div>
      </div>
    </div>
  );
}
