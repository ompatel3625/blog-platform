import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { postService } from '../services/api';
import PostForm from '../components/blog/PostForm';
import { PageLoader } from '../components/common';

export default function EditPostPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    postService.getPost(id)
      .then(({ data }) => setPost(data.data.post))
      .catch(() => { toast.error('Post not found'); navigate('/my-posts'); })
      .finally(() => setFetching(false));
  }, [id, navigate]);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const { data } = await postService.updatePost(id, formData);
      toast.success('Post updated!');
      navigate(`/post/${data.data.post.slug || data.data.post.id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update post';
      const errs = err.response?.data?.errors;
      if (errs?.length) errs.forEach((e) => toast.error(e.message));
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <PageLoader />;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="page-title">Edit Post</h1>
        <p className="text-sm font-sans text-ink-500 mt-1 line-clamp-1">{post?.title}</p>
      </div>
      <div className="card p-8">
        <PostForm initialData={post} onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
