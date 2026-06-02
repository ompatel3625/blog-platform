import React, { useState, useEffect, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { postService } from '../services/api';
import PostCard from '../components/blog/PostCard';
import { PageLoader, EmptyState, Pagination } from '../components/common';

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parseInt(searchParams.get('page') || '1');
  const category = searchParams.get('category') || '';
  const search = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(search);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    try {
      let response;
      if (search) {
        response = await postService.searchPosts({ q: search, page, limit: 9 });
      } else {
        response = await postService.getPosts({ page, limit: 9, category });
      }
      setPosts(response.data.data);
      setPagination(response.data.pagination);
    } catch { setPosts([]); }
    finally { setLoading(false); }
  }, [page, category, search]);

  const fetchCategories = useCallback(async () => {
    try {
      const { data } = await postService.getCategories();
      setCategories(data.data.categories);
    } catch {}
  }, []);

  useEffect(() => { fetchPosts(); fetchCategories(); }, [fetchPosts, fetchCategories]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (searchInput.trim()) params.q = searchInput.trim();
    setSearchParams(params);
  };

  const setCategory = (cat) => {
    const params = {};
    if (cat) params.category = cat;
    setSearchParams(params);
  };

  const setPage = (p) => {
    const params = {};
    if (p > 1) params.page = p;
    if (category) params.category = category;
    if (search) params.q = search;
    setSearchParams(params);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="bg-ink-950 text-parchment">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-20 text-center">
          <h1 className="font-display text-4xl md:text-6xl font-bold mb-4 leading-tight">
            Ideas worth reading.
          </h1>
          <p className="font-sans text-ink-300 text-lg mb-8 max-w-xl mx-auto">
            Discover thoughtful writing on Quillr — your community of writers, thinkers, and storytellers.
          </p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-lg mx-auto">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search posts..."
              className="flex-1 px-4 py-2.5 rounded bg-ink-800 text-parchment placeholder-ink-500
                         border border-ink-700 focus:outline-none focus:border-gold font-sans text-sm"
            />
            <button type="submit" className="bg-gold text-ink-950 px-5 py-2.5 rounded font-sans font-medium text-sm hover:bg-yellow-500 transition-colors">
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        {/* Category filters */}
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8">
            <button
              onClick={() => setCategory('')}
              className={`px-4 py-1.5 rounded-full text-sm font-sans transition-colors ${
                !category ? 'bg-ink-900 text-parchment' : 'bg-white border border-ink-200 text-ink-600 hover:border-ink-400'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.slug)}
                className={`px-4 py-1.5 rounded-full text-sm font-sans transition-colors ${
                  category === cat.slug ? 'bg-ink-900 text-parchment' : 'bg-white border border-ink-200 text-ink-600 hover:border-ink-400'
                }`}
              >
                {cat.name} {cat.post_count > 0 && <span className="text-xs opacity-60">({cat.post_count})</span>}
              </button>
            ))}
          </div>
        )}

        {/* Search result notice */}
        {search && (
          <div className="flex items-center gap-3 mb-6">
            <p className="text-sm font-sans text-ink-500">
              Results for "<span className="text-ink-900 font-medium">{search}</span>"
              {pagination.total !== undefined && ` — ${pagination.total} post${pagination.total !== 1 ? 's' : ''}`}
            </p>
            <button onClick={() => { setSearchInput(''); setSearchParams({}); }}
              className="text-xs font-sans text-rust hover:underline">
              Clear
            </button>
          </div>
        )}

        {/* Posts grid */}
        {loading ? (
          <PageLoader />
        ) : posts.length === 0 ? (
          <EmptyState
            icon="📝"
            title="No posts found"
            description={search ? `No results for "${search}". Try a different search.` : 'Be the first to write something!'}
            action={<Link to="/create-post" className="btn-primary">Start Writing</Link>}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
            <Pagination
              page={page}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>
    </div>
  );
}
