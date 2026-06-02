import React, { useState, useEffect, useCallback } from 'react';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { userService, postService } from '../services/api';
import { PageLoader, Pagination, ConfirmModal } from '../components/common';
import { Link } from 'react-router-dom';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [userPagination, setUserPagination] = useState({});
  const [postPagination, setPostPagination] = useState({});
  const [userPage, setUserPage] = useState(1);
  const [postPage, setPostPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [deleteModal, setDeleteModal] = useState({ open: false, type: null, item: null });
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page: userPage, limit: 15 };
      if (search) params.search = search;
      const { data } = await userService.getAllUsers(params);
      setUsers(data.data);
      setUserPagination(data.pagination);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [userPage, search]);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await postService.getPosts({ page: postPage, limit: 15 });
      setPosts(data.data);
      setPostPagination(data.pagination);
    } catch { toast.error('Failed to load posts'); }
    finally { setLoading(false); }
  }, [postPage]);

  useEffect(() => {
    if (activeTab === 'users') fetchUsers();
    else fetchPosts();
  }, [activeTab, fetchUsers, fetchPosts]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      if (deleteModal.type === 'user') {
        await userService.deleteUser(deleteModal.item.id);
        toast.success('User deleted');
        fetchUsers();
      } else {
        await postService.deletePost(deleteModal.item.id);
        toast.success('Post deleted');
        fetchPosts();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    } finally {
      setDeleting(false);
      setDeleteModal({ open: false, type: null, item: null });
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="page-title">Admin Panel</h1>
        <p className="text-sm font-sans text-ink-500 mt-1">Manage users, posts, and platform content</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-ink-200">
        {['users', 'posts'].map((t) => (
          <button
            key={t}
            onClick={() => { setActiveTab(t); setSearch(''); }}
            className={`px-5 py-2.5 text-sm font-sans capitalize transition-colors -mb-px border-b-2 ${
              activeTab === t
                ? 'border-ink-900 text-ink-900 font-medium'
                : 'border-transparent text-ink-500 hover:text-ink-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Users tab */}
      {activeTab === 'users' && (
        <div>
          {/* Search */}
          <div className="mb-4">
            <input
              type="text"
              className="input-field max-w-sm"
              placeholder="Search users..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setUserPage(1); }}
            />
          </div>

          {loading ? <PageLoader /> : (
            <>
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-sans">
                    <thead className="bg-ink-50 border-b border-ink-100">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">User</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Email</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Role</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Status</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Joined</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-50">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-ink-50/50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-gold flex items-center justify-center text-xs font-bold text-ink-950">
                                {u.username?.[0]?.toUpperCase()}
                              </div>
                              <div>
                                <p className="font-medium text-ink-800">{u.username}</p>
                                {u.full_name && <p className="text-xs text-ink-400">{u.full_name}</p>}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-ink-500">{u.email}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-ink-100 text-ink-600'
                            }`}>{u.role}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              u.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                            }`}>{u.is_active ? 'Active' : 'Inactive'}</span>
                          </td>
                          <td className="px-4 py-3 text-ink-400">
                            {format(new Date(u.created_at), 'MMM d, yyyy')}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => setDeleteModal({ open: true, type: 'user', item: u })}
                              className="text-xs text-rust hover:underline"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {users.length === 0 && (
                    <div className="text-center py-10 text-ink-400 text-sm">No users found.</div>
                  )}
                </div>
              </div>
              <Pagination page={userPage} totalPages={userPagination.totalPages} onPageChange={setUserPage} />
            </>
          )}
        </div>
      )}

      {/* Posts tab */}
      {activeTab === 'posts' && (
        <div>
          {loading ? <PageLoader /> : (
            <>
              <div className="card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm font-sans">
                    <thead className="bg-ink-50 border-b border-ink-100">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Title</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Author</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Category</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Status</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-ink-500 uppercase tracking-wider">Date</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink-50">
                      {posts.map((post) => (
                        <tr key={post.id} className="hover:bg-ink-50/50 transition-colors">
                          <td className="px-4 py-3">
                            <Link
                              to={`/post/${post.slug || post.id}`}
                              className="font-medium text-ink-800 hover:text-gold transition-colors line-clamp-1 block max-w-xs"
                            >
                              {post.title}
                            </Link>
                          </td>
                          <td className="px-4 py-3 text-ink-500">{post.author_username}</td>
                          <td className="px-4 py-3 text-ink-500">{post.category_name || '—'}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              post.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                            }`}>{post.status}</span>
                          </td>
                          <td className="px-4 py-3 text-ink-400">
                            {format(new Date(post.created_at), 'MMM d, yyyy')}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex gap-3 justify-end">
                              <Link to={`/edit-post/${post.id}`} className="text-xs text-gold hover:underline">Edit</Link>
                              <button
                                onClick={() => setDeleteModal({ open: true, type: 'post', item: post })}
                                className="text-xs text-rust hover:underline"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {posts.length === 0 && (
                    <div className="text-center py-10 text-ink-400 text-sm">No posts found.</div>
                  )}
                </div>
              </div>
              <Pagination page={postPage} totalPages={postPagination.totalPages} onPageChange={setPostPage} />
            </>
          )}
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal.open}
        title={`Delete ${deleteModal.type === 'user' ? 'User' : 'Post'}`}
        message={`Permanently delete "${deleteModal.item?.username || deleteModal.item?.title}"? This cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ open: false, type: null, item: null })}
        loading={deleting}
        danger
      />
    </div>
  );
}
