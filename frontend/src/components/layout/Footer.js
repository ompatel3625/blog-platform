import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-ink-950 border-t border-ink-800 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <span className="font-display text-xl text-parchment">Quillr</span>
            <p className="mt-2 text-sm font-sans text-ink-400 leading-relaxed">
              Quillr is a platform for writers and thinkers to share ideas with the world.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-sans font-semibold text-ink-300 uppercase tracking-wider mb-3">Explore</h4>
            <div className="space-y-2">
              <Link to="/" className="block text-sm font-sans text-ink-400 hover:text-parchment transition-colors">Home</Link>
              <Link to="/register" className="block text-sm font-sans text-ink-400 hover:text-parchment transition-colors">Start Writing</Link>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-sans font-semibold text-ink-300 uppercase tracking-wider mb-3">Account</h4>
            <div className="space-y-2">
              <Link to="/login" className="block text-sm font-sans text-ink-400 hover:text-parchment transition-colors">Login</Link>
              <Link to="/register" className="block text-sm font-sans text-ink-400 hover:text-parchment transition-colors">Register</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-ink-800 mt-8 pt-6 text-center">
          <p className="text-xs font-sans text-ink-500">
            © {new Date().getFullYear()} Quillr Blog Platform. Built with React & Node.js.
          </p>
        </div>
      </div>
    </footer>
  );
}
