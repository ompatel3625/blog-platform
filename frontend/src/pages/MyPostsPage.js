import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { postService } from '../services/api';
import PostCard from '../components/blog/PostCard';
import { PageLoader, EmptyState, Pagination, ConfirmModal } from '../components/common';

export default function MyPostsPage() {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, post: null });
  const [deleting, setDeleting] = useState(false);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (statusFilter) params.status = statusFilter;
      const { data } = await postService.getMyPosts(params);
      setPosts(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  const confirmDelete = (post) => setDeleteModal({ open: true, post });

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await postService.deletePost(deleteModal.post.id);
      toast.success('Post deleted');
      fetchPosts();
    } catch {
      toast.error('Failed to delete post');
    } finally {
      setDeleting(false);
      setDeleteModal({ open: false, post: null });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="page-title">My Posts</h1>
          <p className="text-sm font-sans text-ink-500 mt-1">
            {pagination.total !== undefined && `${pagination.total} post${pagination.total !== 1 ? 's' : ''}`}
          </p>
        </div>
        <Link to="/create-post" className="btn-primary">+ New Post</Link>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1 mb-6 bg-cream rounded-lg p-1 w-fit">
        {[
          { label: 'All', value: '' },
          { label: 'Published', value: 'published' },
          { label: 'Drafts', value: 'draft' },
        ].map((f) => (
          <button
            key={f.value}
            onClick={() => { setStatusFilter(f.value); setPage(1); }}
            className={`px-4 py-1.5 rounded text-sm font-sans transition-colors ${
              statusFilter === f.value
                ? 'bg-white shadow text-ink-900 font-medium'
                : 'text-ink-500 hover:text-ink-700'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Posts grid */}
      {loading ? (
        <PageLoader />
      ) : posts.length === 0 ? (
        <EmptyState
          icon="✍️"
          title="No posts yet"
          description="Start writing and share your ideas with the world."
          action={<Link to="/create-post" className="btn-primary">Write Your First Post</Link>}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                showActions
                onDelete={confirmDelete}
              />
            ))}
          </div>
          <Pagination
            page={page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Delete confirm modal */}
      <ConfirmModal
        isOpen={deleteModal.open}
        title="Delete Post"
        message={`Delete "${deleteModal.post?.title}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, post: null })}
        loading={deleting}
        danger
      />
    </div>
  );
}
