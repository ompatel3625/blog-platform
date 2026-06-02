import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { postService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import CommentSection from '../components/comments/CommentSection';
import { PageLoader, StatusBadge, Avatar } from '../components/common';
import { ConfirmModal } from '../components/common';

const UPLOADS_URL = process.env.REACT_APP_UPLOADS_URL || 'http://localhost:5000';

export default function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    postService.getPost(id)
      .then(({ data }) => setPost(data.data.post))
      .catch(() => { toast.error('Post not found'); navigate('/'); })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await postService.deletePost(post.id);
      toast.success('Post deleted');
      navigate('/');
    } catch {
      toast.error('Failed to delete post');
    } finally {
      setDeleting(false);
      setDeleteModal(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!post) return null;

  const canEdit = user && (isAdmin || user.id === post.author_id);
  const imageUrl = post.featured_image ? `${UPLOADS_URL}${post.featured_image}` : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Category breadcrumb */}
      <div className="flex items-center gap-2 mb-4 text-sm font-sans text-ink-400">
        <Link to="/" className="hover:text-gold transition-colors">Home</Link>
        <span>/</span>
        {post.category_name && (
          <>
            <Link to={`/?category=${post.category_slug}`} className="hover:text-gold transition-colors">
              {post.category_name}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="text-ink-600 line-clamp-1">{post.title}</span>
      </div>

      {/* Status badge (non-published) */}
      {post.status !== 'published' && (
        <div className="mb-4">
          <StatusBadge status={post.status} />
        </div>
      )}

      {/* Title */}
      <h1 className="font-display text-3xl md:text-4xl font-bold text-ink-950 leading-tight mb-4">
        {post.title}
      </h1>

      {/* Description */}
      {post.description && (
        <p className="font-sans text-lg text-ink-500 leading-relaxed mb-6 border-l-4 border-gold pl-4">
          {post.description}
        </p>
      )}

      {/* Author + meta */}
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-ink-100">
        <div className="flex items-center gap-3">
          <Avatar
            user={{ username: post.author_username, avatar: post.author_avatar }}
            size="md"
          />
          <div>
            <p className="text-sm font-sans font-semibold text-ink-800">
              {post.author_name || post.author_username}
            </p>
            <p className="text-xs font-sans text-ink-400">
              {format(new Date(post.created_at), 'MMMM d, yyyy')}
              {post.updated_at !== post.created_at && ' · Updated ' + format(new Date(post.updated_at), 'MMM d')}
            </p>
          </div>
        </div>

        {/* Actions */}
        {canEdit && (
          <div className="flex gap-2">
            <Link to={`/edit-post/${post.id}`} className="btn-secondary text-xs py-1.5 px-3">
              Edit
            </Link>
            <button onClick={() => setDeleteModal(true)} className="btn-danger text-xs py-1.5 px-3">
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Cover image */}
      {imageUrl && (
        <div className="mb-8 rounded-xl overflow-hidden shadow-sm">
          <img src={imageUrl} alt={post.title} className="w-full max-h-96 object-cover" />
        </div>
      )}

      {/* Content */}
      <div className="blog-content prose prose-lg max-w-none mb-10 whitespace-pre-wrap">
        {post.content}
      </div>

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-6 border-t border-ink-100 mb-4">
          {post.tags.map((tag) => (
            <Link key={tag.id} to={`/?q=${tag.name}`} className="tag">
              #{tag.name}
            </Link>
          ))}
        </div>
      )}

      {/* Author card */}
      <div className="bg-cream rounded-xl p-5 flex gap-4 items-start mt-8">
        <Avatar
          user={{ username: post.author_username, avatar: post.author_avatar }}
          size="lg"
        />
        <div>
          <p className="font-sans font-semibold text-ink-800">
            {post.author_name || post.author_username}
          </p>
          <p className="text-sm font-sans text-ink-500 mt-1">
            {post.author_bio || 'A writer on Quillr.'}
          </p>
        </div>
      </div>

      {/* Comments */}
      {post.status === 'published' && (
        <div className="mt-12 pt-8 border-t border-ink-100">
          <CommentSection postId={post.id} />
        </div>
      )}

      {/* Delete confirm modal */}
      <ConfirmModal
        isOpen={deleteModal}
        title="Delete Post"
        message={`Are you sure you want to delete "${post.title}"? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal(false)}
        loading={deleting}
        danger
      />
    </div>
  );
}
