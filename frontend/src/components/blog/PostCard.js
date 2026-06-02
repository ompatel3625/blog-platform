import React from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const UPLOADS_URL = process.env.REACT_APP_UPLOADS_URL || 'http://localhost:5000';

export default function PostCard({ post, onDelete, onEdit, showActions = false }) {
  const imageUrl = post.featured_image ? `${UPLOADS_URL}${post.featured_image}` : null;

  return (
    <article className="card overflow-hidden group hover:shadow-md transition-shadow duration-200">
      {/* Image */}
      <div className="aspect-[16/9] bg-ink-100 overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-ink-100 to-cream">
            <span className="text-4xl opacity-20">✍</span>
          </div>
        )}
      </div>

      <div className="p-5">
        {/* Category + status */}
        <div className="flex items-center gap-2 mb-2">
          {post.category_name && (
            <span className="text-xs font-sans font-medium text-gold uppercase tracking-wide">
              {post.category_name}
            </span>
          )}
          {showActions && (
            <span className={`text-xs font-sans px-2 py-0.5 rounded-full ${
              post.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {post.status}
            </span>
          )}
        </div>

        {/* Title */}
        <Link to={`/post/${post.slug || post.id}`}>
          <h2 className="font-display text-lg font-semibold text-ink-900 leading-tight mb-2
                         group-hover:text-gold transition-colors line-clamp-2">
            {post.title}
          </h2>
        </Link>

        {/* Description */}
        {post.description && (
          <p className="text-sm font-sans text-ink-500 leading-relaxed mb-3 line-clamp-2">
            {post.description}
          </p>
        )}

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {post.tags.slice(0, 3).map((tag) => (
              <span key={tag.id} className="tag">{tag.name}</span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-ink-100">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gold flex items-center justify-center text-xs text-ink-950 font-bold">
              {(post.author_name || post.author_username)?.[0]?.toUpperCase()}
            </div>
            <span className="text-xs font-sans text-ink-500">
              {post.author_name || post.author_username}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-sans text-ink-400">
            {post.created_at && (
              <span>{format(new Date(post.created_at), 'MMM d, yyyy')}</span>
            )}
            {post.comment_count > 0 && (
              <span>{post.comment_count} comment{post.comment_count !== 1 ? 's' : ''}</span>
            )}
          </div>
        </div>

        {/* Actions */}
        {showActions && (
          <div className="flex gap-2 mt-3 pt-3 border-t border-ink-100">
            <Link to={`/edit-post/${post.id}`}
              className="flex-1 text-center text-xs font-sans py-1.5 border border-ink-200 rounded hover:bg-ink-50 transition-colors text-ink-600">
              Edit
            </Link>
            <button onClick={() => onDelete && onDelete(post)}
              className="flex-1 text-xs font-sans py-1.5 border border-rust/30 rounded hover:bg-red-50 transition-colors text-rust">
              Delete
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
