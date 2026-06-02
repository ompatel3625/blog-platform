import React from 'react';

// Loading spinner
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-5 h-5', md: 'w-7 h-7', lg: 'w-10 h-10' };
  return (
    <div className={`${sizes[size]} border-3 border-ink-200 border-t-ink-800 rounded-full animate-spin ${className}`}
      style={{ borderWidth: 3, borderTopColor: '#2e201a', borderColor: '#d9d0c0' }} />
  );
};

// Full page loader
export const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[400px]">
    <Spinner size="lg" />
  </div>
);

// Empty state
export const EmptyState = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
    {icon && <div className="text-5xl mb-4 opacity-40">{icon}</div>}
    <h3 className="font-display text-xl text-ink-700 mb-2">{title}</h3>
    {description && <p className="text-sm font-sans text-ink-400 mb-6 max-w-sm">{description}</p>}
    {action}
  </div>
);

// Pagination
export const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="flex items-center justify-center gap-1 mt-8">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="px-3 py-2 text-sm font-sans text-ink-600 hover:text-ink-900 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        ← Prev
      </button>
      {start > 1 && (
        <>
          <button onClick={() => onPageChange(1)} className="px-3 py-1.5 text-sm font-sans rounded hover:bg-ink-100">1</button>
          {start > 2 && <span className="text-ink-400 text-sm">…</span>}
        </>
      )}
      {pages.map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`px-3 py-1.5 text-sm font-sans rounded transition-colors ${
            p === page ? 'bg-ink-900 text-parchment' : 'hover:bg-ink-100 text-ink-600'
          }`}
        >
          {p}
        </button>
      ))}
      {end < totalPages && (
        <>
          {end < totalPages - 1 && <span className="text-ink-400 text-sm">…</span>}
          <button onClick={() => onPageChange(totalPages)} className="px-3 py-1.5 text-sm font-sans rounded hover:bg-ink-100">{totalPages}</button>
        </>
      )}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === totalPages}
        className="px-3 py-2 text-sm font-sans text-ink-600 hover:text-ink-900 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Next →
      </button>
    </div>
  );
};

// Confirm modal
export const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, loading = false, danger = true }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-ink-950/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-sm w-full p-6">
        <h3 className="font-display text-lg text-ink-900 mb-2">{title}</h3>
        <p className="text-sm font-sans text-ink-500 mb-6">{message}</p>
        <div className="flex gap-3 justify-end">
          <button onClick={onCancel} className="btn-secondary" disabled={loading}>Cancel</button>
          <button onClick={onConfirm} className={danger ? 'btn-danger' : 'btn-primary'} disabled={loading}>
            {loading ? 'Processing...' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Status badge
export const StatusBadge = ({ status }) => (
  <span className={status === 'published' ? 'badge-published' : 'badge-draft'}>
    {status === 'published' ? '● Published' : '○ Draft'}
  </span>
);

// Avatar
export const Avatar = ({ user, size = 'md' }) => {
  const sizes = { sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-base', lg: 'w-14 h-14 text-xl' };
  const avatarUrl = user?.avatar
    ? `${process.env.REACT_APP_UPLOADS_URL || 'http://localhost:5000'}${user.avatar}`
    : null;

  if (avatarUrl) {
    return <img src={avatarUrl} alt={user?.username} className={`${sizes[size]} rounded-full object-cover`} />;
  }
  return (
    <div className={`${sizes[size]} rounded-full bg-gold flex items-center justify-center text-ink-950 font-sans font-bold`}>
      {user?.username?.[0]?.toUpperCase() || '?'}
    </div>
  );
};
