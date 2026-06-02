import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { userService } from '../services/api';
import { format } from 'date-fns';

const StatCard = ({ label, value, icon, color }) => (
  <div className="card p-5 flex items-center gap-4">
    <div className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl ${color}`}>{icon}</div>
    <div>
      <p className="text-sm font-sans text-ink-400">{label}</p>
      <p className="font-display text-2xl font-bold text-ink-900">{value}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      setLoading(true);
      userService.getDashboardStats()
        .then(({ data }) => setStats(data.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [isAdmin]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="page-title">Dashboard</h1>
        <p className="text-sm font-sans text-ink-500 mt-1">
          Welcome back, <span className="font-medium text-ink-800">{user?.full_name || user?.username}</span>
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <Link to="/create-post" className="card p-5 hover:shadow-md transition-shadow group">
          <div className="text-2xl mb-2">✍️</div>
          <h3 className="font-sans font-semibold text-ink-800 group-hover:text-gold transition-colors">Write New Post</h3>
          <p className="text-xs font-sans text-ink-400 mt-1">Share your ideas</p>
        </Link>
        <Link to="/my-posts" className="card p-5 hover:shadow-md transition-shadow group">
          <div className="text-2xl mb-2">📚</div>
          <h3 className="font-sans font-semibold text-ink-800 group-hover:text-gold transition-colors">My Posts</h3>
          <p className="text-xs font-sans text-ink-400 mt-1">Manage your writing</p>
        </Link>
        <Link to="/profile" className="card p-5 hover:shadow-md transition-shadow group">
          <div className="text-2xl mb-2">👤</div>
          <h3 className="font-sans font-semibold text-ink-800 group-hover:text-gold transition-colors">Profile</h3>
          <p className="text-xs font-sans text-ink-400 mt-1">Update your info</p>
        </Link>
      </div>

      {/* Admin stats */}
      {isAdmin && (
        <>
          <h2 className="section-title mb-4">Platform Overview</h2>
          {loading ? (
            <div className="flex justify-center py-8"><div className="spinner" /></div>
          ) : stats ? (
            <>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
                <StatCard label="Total Users" value={stats.stats.totalUsers} icon="👥" color="bg-blue-100" />
                <StatCard label="Total Posts" value={stats.stats.totalPosts} icon="📝" color="bg-purple-100" />
                <StatCard label="Published" value={stats.stats.publishedPosts} icon="✅" color="bg-green-100" />
                <StatCard label="Drafts" value={stats.stats.draftPosts} icon="📋" color="bg-amber-100" />
                <StatCard label="Comments" value={stats.stats.totalComments} icon="💬" color="bg-pink-100" />
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="card p-5">
                  <h3 className="font-sans font-semibold text-ink-800 mb-4">Recent Posts</h3>
                  <div className="space-y-3">
                    {stats.recentPosts.map((post) => (
                      <div key={post.id} className="flex items-center justify-between">
                        <div>
                          <Link to={`/post/${post.id}`} className="text-sm font-sans text-ink-700 hover:text-gold line-clamp-1">{post.title}</Link>
                          <p className="text-xs font-sans text-ink-400">{post.author} · {format(new Date(post.created_at), 'MMM d')}</p>
                        </div>
                        <span className={`text-xs font-sans px-2 py-0.5 rounded-full ${post.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                          {post.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card p-5">
                  <h3 className="font-sans font-semibold text-ink-800 mb-4">Recent Users</h3>
                  <div className="space-y-3">
                    {stats.recentUsers.map((u) => (
                      <div key={u.id} className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-sans font-medium text-ink-700">{u.username}</p>
                          <p className="text-xs font-sans text-ink-400">{u.email}</p>
                        </div>
                        <span className={`text-xs font-sans px-2 py-0.5 rounded-full ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-ink-100 text-ink-600'}`}>
                          {u.role}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
