import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { postService } from '../../services/api';

const UPLOADS_URL = process.env.REACT_APP_UPLOADS_URL || 'http://localhost:5000';

export default function PostForm({ initialData, onSubmit, loading }) {
  const [categories, setCategories] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState(initialData?.tags?.map((t) => t.name) || []);
  const [imagePreview, setImagePreview] = useState(
    initialData?.featured_image ? `${UPLOADS_URL}${initialData.featured_image}` : null
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: {
      title: initialData?.title || '',
      description: initialData?.description || '',
      content: initialData?.content || '',
      category_id: initialData?.category_id || '',
      status: initialData?.status || 'draft',
    },
  });

  useEffect(() => {
    postService.getCategories().then(({ data }) => setCategories(data.data.categories)).catch(() => {});
  }, []);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t) && tags.length < 10) {
      setTags([...tags, t]);
      setTagInput('');
    }
  };

  const removeTag = (t) => setTags(tags.filter((tag) => tag !== t));

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setImagePreview(URL.createObjectURL(file));
  };

  const handleFormSubmit = (data) => {
    const formData = new FormData();
    formData.append('title', data.title);
    formData.append('description', data.description || '');
    formData.append('content', data.content);
    formData.append('status', data.status);
    if (data.category_id) formData.append('category_id', data.category_id);
    tags.forEach((t) => formData.append('tags[]', t));
    if (data.featured_image?.[0]) formData.append('featured_image', data.featured_image[0]);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Title */}
      <div>
        <label className="label">Title <span className="text-rust">*</span></label>
        <input
          className="input-field font-display text-lg"
          placeholder="Your post title..."
          {...register('title', {
            required: 'Title is required',
            minLength: { value: 5, message: 'Min 5 characters' },
            maxLength: { value: 255, message: 'Max 255 characters' },
          })}
        />
        {errors.title && <p className="error-text">{errors.title.message}</p>}
      </div>

      {/* Description */}
      <div>
        <label className="label">Short Description</label>
        <textarea
          className="input-field resize-none"
          rows={2}
          placeholder="A brief summary of your post..."
          {...register('description', { maxLength: { value: 500, message: 'Max 500 characters' } })}
        />
        {errors.description && <p className="error-text">{errors.description.message}</p>}
      </div>

      {/* Content */}
      <div>
        <label className="label">Content <span className="text-rust">*</span></label>
        <textarea
          className="input-field font-body resize-y"
          rows={14}
          placeholder="Write your post content here... (Markdown supported)"
          {...register('content', { required: 'Content is required' })}
        />
        {errors.content && <p className="error-text">{errors.content.message}</p>}
      </div>

      {/* Two-column row */}
      <div className="grid md:grid-cols-2 gap-5">
        {/* Category */}
        <div>
          <label className="label">Category</label>
          <select className="input-field" {...register('category_id')}>
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="label">Status</label>
          <select className="input-field" {...register('status')}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="label">Tags (max 10)</label>
        <div className="flex gap-2 mb-2">
          <input
            type="text"
            className="input-field flex-1"
            placeholder="Add a tag..."
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
          />
          <button type="button" onClick={addTag} className="btn-secondary px-4">Add</button>
        </div>
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="flex items-center gap-1 tag">
                {t}
                <button type="button" onClick={() => removeTag(t)} className="text-ink-500 hover:text-rust ml-1">×</button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Cover image */}
      <div>
        <label className="label">Cover Image</label>
        {imagePreview && (
          <div className="mb-3 rounded-lg overflow-hidden border border-ink-200">
            <img src={imagePreview} alt="preview" className="w-full max-h-48 object-cover" />
          </div>
        )}
        <input
          type="file"
          accept="image/*"
          className="block w-full text-sm font-sans text-ink-500
                     file:mr-4 file:py-2 file:px-4 file:rounded file:border-0
                     file:text-sm file:font-sans file:bg-ink-100 file:text-ink-700
                     hover:file:bg-ink-200 cursor-pointer"
          {...register('featured_image')}
          onChange={(e) => { handleImageChange(e); register('featured_image').onChange(e); }}
        />
        <p className="text-xs font-sans text-ink-400 mt-1">Max 5MB · JPG, PNG, WebP, GIF</p>
      </div>

      {/* Submit buttons */}
      <div className="flex gap-3 pt-2">
        <button type="submit" name="status" value="published" className="btn-primary" disabled={loading}>
          {loading ? 'Saving...' : (initialData ? 'Update Post' : 'Save Post')}
        </button>
      </div>
    </form>
  );
}
