import React, { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { useAuth } from '../../contexts/AuthContext';
import { commentService } from '../../services/api';
import { Avatar, Pagination } from '../common';

export default function CommentSection({ postId }) {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [text, setText] = useState('');
  const [editId, setEditId] = useState(null);
  const [editText, setEditText] = useState('');

  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await commentService.getComments({ post_id: postId, page, limit: 15 });
      setComments(data.data);
      setTotal(data.pagination.total);
    } catch { toast.error('Failed to load comments'); }
    finally { setLoading(false); }
  }, [postId, page]);

  useEffect(() => { loadComments(); }, [loadComments]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    try {
      await commentService.addComment({ post_id: postId, content: text.trim() });
      setText('');
      setPage(1);
      loadComments();
      toast.success('Comment posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    } finally { setSubmitting(false); }
  };

  const handleEdit = async (id) => {
    if (!editText.trim()) return;
    try {
      await commentService.updateComment(id, { content: editText.trim() });
      setEditId(null);
      loadComments();
      toast.success('Comment updated');
    } catch { toast.error('Failed to update comment'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentService.deleteComment(id);
      loadComments();
      toast.success('Comment deleted');
    } catch { toast.error('Failed to delete comment'); }
  };

  return (
    <section className="mt-12">
      <h2 className="font-display text-2xl text-ink-900 mb-6">
        Comments {total > 0 && <span className="text-lg text-ink-400 font-normal">({total})</span>}
      </h2>

      {/* Write comment */}
      {isAuthenticated ? (
        <form onSubmit={handleSubmit} className="mb-8">
          <div className="flex gap-3">
            <Avatar user={user} size="sm" />
            <div className="flex-1">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Share your thoughts..."
                rows={3}
                className="input-field resize-none"
                maxLength={1000}
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs font-sans text-ink-400">{text.length}/1000</span>
                <button type="submit" className="btn-primary py-2 px-4 text-xs" disabled={submitting || !text.trim()}>
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <p className="text-sm font-sans text-ink-500 bg-cream rounded p-4 mb-8">
          <a href="/login" className="text-gold hover:underline">Log in</a> to join the conversation.
        </p>
      )}

      {/* Comment list */}
      {loading ? (
        <div className="flex justify-center py-8"><div className="spinner" /></div>
      ) : comments.length === 0 ? (
        <p className="text-sm font-sans text-ink-400 text-center py-8">No comments yet. Be the first to comment!</p>
      ) : (
        <div className="space-y-6">
          {comments.map((comment) => (
            <div key={comment.id} className="flex gap-3">
              <Avatar user={{ username: comment.username, avatar: comment.avatar }} size="sm" />
              <div className="flex-1">
                <div className="flex items-baseline gap-2 mb-1">
                  <span className="text-sm font-sans font-medium text-ink-800">{comment.full_name || comment.username}</span>
                  <span className="text-xs font-sans text-ink-400">
                    {format(new Date(comment.created_at), 'MMM d, yyyy · h:mm a')}
                  </span>
                  {comment.updated_at !== comment.created_at && (
                    <span className="text-xs font-sans text-ink-300 italic">edited</span>
                  )}
                </div>

                {editId === comment.id ? (
                  <div>
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      className="input-field resize-none text-sm"
                      rows={2}
                      maxLength={1000}
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={() => handleEdit(comment.id)} className="btn-primary text-xs py-1 px-3">Save</button>
                      <button onClick={() => setEditId(null)} className="btn-secondary text-xs py-1 px-3">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm font-sans text-ink-600 leading-relaxed">{comment.content}</p>
                )}

                {/* Comment actions */}
                {user && (user.id === comment.user_id || user.role === 'admin') && editId !== comment.id && (
                  <div className="flex gap-3 mt-1">
                    {user.id === comment.user_id && (
                      <button
                        onClick={() => { setEditId(comment.id); setEditText(comment.content); }}
                        className="text-xs font-sans text-ink-400 hover:text-gold transition-colors"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="text-xs font-sans text-ink-400 hover:text-rust transition-colors"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={Math.ceil(total / 15)} onPageChange={setPage} />
    </section>
  );
}
