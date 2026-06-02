import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { postService } from '../services/api';
import PostForm from '../components/blog/PostForm';

export default function CreatePostPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (formData) => {
    setLoading(true);
    try {
      const { data } = await postService.createPost(formData);
      toast.success('Post created!');
      navigate(`/post/${data.data.post.slug || data.data.post.id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create post';
      const errs = err.response?.data?.errors;
      if (errs?.length) errs.forEach((e) => toast.error(e.message));
      else toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="page-title">Write a Post</h1>
        <p className="text-sm font-sans text-ink-500 mt-1">Share your ideas with the world</p>
      </div>
      <div className="card p-8">
        <PostForm onSubmit={handleSubmit} loading={loading} />
      </div>
    </div>
  );
}
