import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/api';
import { Avatar, ConfirmModal } from '../components/common';
import { userService } from '../services/api';
import { useNavigate } from 'react-router-dom';

const UPLOADS_URL = process.env.REACT_APP_UPLOADS_URL || 'http://localhost:5000';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(
    user?.avatar ? `${UPLOADS_URL}${user.avatar}` : null
  );
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const profileForm = useForm({
    defaultValues: {
      full_name: user?.full_name || '',
      username: user?.username || '',
      bio: user?.bio || '',
    },
  });

  const passwordForm = useForm();

  const onProfileSubmit = async (data) => {
    setLoading(true);
    const formData = new FormData();
    if (data.full_name) formData.append('full_name', data.full_name);
    if (data.username) formData.append('username', data.username);
    if (data.bio !== undefined) formData.append('bio', data.bio);
    if (data.avatar?.[0]) formData.append('avatar', data.avatar[0]);

    try {
      const { data: res } = await authService.updateProfile(formData);
      updateUser(res.data.user);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const onPasswordSubmit = async (data) => {
    setLoading(true);
    try {
      await authService.changePassword({
        current_password: data.current_password,
        new_password: data.new_password,
      });
      toast.success('Password changed. Please log in again.');
      await logout();
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await userService.deleteMyAccount();
      await logout();
      toast.success('Account deleted');
      navigate('/');
    } catch {
      toast.error('Failed to delete account');
    } finally {
      setDeleting(false);
      setDeleteModal(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile' },
    { id: 'password', label: 'Password' },
    { id: 'danger', label: 'Danger Zone' },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="page-title">Account Settings</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 border-b border-ink-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2.5 text-sm font-sans transition-colors -mb-px border-b-2 ${
              activeTab === t.id
                ? 'border-ink-900 text-ink-900 font-medium'
                : 'border-transparent text-ink-500 hover:text-ink-700'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {activeTab === 'profile' && (
        <div className="card p-6">
          {/* Avatar */}
          <div className="flex items-center gap-4 mb-6 pb-6 border-b border-ink-100">
            {avatarPreview ? (
              <img src={avatarPreview} alt="avatar" className="w-16 h-16 rounded-full object-cover border-2 border-ink-200" />
            ) : (
              <Avatar user={user} size="lg" />
            )}
            <div>
              <p className="font-sans font-medium text-ink-800">{user?.full_name || user?.username}</p>
              <p className="text-sm font-sans text-ink-400">{user?.email}</p>
              <span className={`text-xs font-sans px-2 py-0.5 rounded-full mt-1 inline-block ${
                user?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-ink-100 text-ink-600'
              }`}>{user?.role}</span>
            </div>
          </div>

          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-5">
            <div>
              <label className="label">Full Name</label>
              <input
                className="input-field"
                placeholder="Your full name"
                {...profileForm.register('full_name', { maxLength: { value: 100, message: 'Max 100 chars' } })}
              />
              {profileForm.formState.errors.full_name && (
                <p className="error-text">{profileForm.formState.errors.full_name.message}</p>
              )}
            </div>

            <div>
              <label className="label">Username</label>
              <input
                className="input-field"
                {...profileForm.register('username', {
                  minLength: { value: 3, message: 'Min 3 characters' },
                  pattern: { value: /^[a-zA-Z0-9_]+$/, message: 'Letters, numbers, underscores only' },
                })}
              />
              {profileForm.formState.errors.username && (
                <p className="error-text">{profileForm.formState.errors.username.message}</p>
              )}
            </div>

            <div>
              <label className="label">Bio</label>
              <textarea
                className="input-field resize-none"
                rows={3}
                placeholder="Tell readers about yourself..."
                {...profileForm.register('bio', { maxLength: { value: 500, message: 'Max 500 chars' } })}
              />
              {profileForm.formState.errors.bio && (
                <p className="error-text">{profileForm.formState.errors.bio.message}</p>
              )}
            </div>

            <div>
              <label className="label">Avatar Image</label>
              <input
                type="file"
                accept="image/*"
                className="block w-full text-sm font-sans text-ink-500
                           file:mr-4 file:py-2 file:px-4 file:rounded file:border-0
                           file:text-sm file:font-sans file:bg-ink-100 file:text-ink-700
                           hover:file:bg-ink-200 cursor-pointer"
                {...profileForm.register('avatar')}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) setAvatarPreview(URL.createObjectURL(file));
                  profileForm.register('avatar').onChange(e);
                }}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* Password tab */}
      {activeTab === 'password' && (
        <div className="card p-6">
          <form onSubmit={passwordForm.handleSubmit(onPasswordSubmit)} className="space-y-5">
            <div>
              <label className="label">Current Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Your current password"
                {...passwordForm.register('current_password', { required: 'Current password required' })}
              />
              {passwordForm.formState.errors.current_password && (
                <p className="error-text">{passwordForm.formState.errors.current_password.message}</p>
              )}
            </div>

            <div>
              <label className="label">New Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="At least 8 chars, uppercase, number & symbol"
                {...passwordForm.register('new_password', {
                  required: 'New password required',
                  minLength: { value: 8, message: 'Min 8 characters' },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
                    message: 'Must include uppercase, lowercase, number & special character',
                  },
                })}
              />
              {passwordForm.formState.errors.new_password && (
                <p className="error-text">{passwordForm.formState.errors.new_password.message}</p>
              )}
            </div>

            <div>
              <label className="label">Confirm New Password</label>
              <input
                type="password"
                className="input-field"
                placeholder="Repeat new password"
                {...passwordForm.register('confirm_new_password', {
                  required: 'Please confirm your new password',
                  validate: (v) =>
                    v === passwordForm.watch('new_password') || 'Passwords do not match',
                })}
              />
              {passwordForm.formState.errors.confirm_new_password && (
                <p className="error-text">{passwordForm.formState.errors.confirm_new_password.message}</p>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      )}

      {/* Danger Zone */}
      {activeTab === 'danger' && (
        <div className="card p-6 border-rust/30">
          <h2 className="font-display text-lg text-rust mb-2">Danger Zone</h2>
          <p className="text-sm font-sans text-ink-500 mb-6">
            Permanently delete your account and all your data. This action cannot be undone.
          </p>
          <button
            onClick={() => setDeleteModal(true)}
            className="btn-danger"
          >
            Delete My Account
          </button>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteModal}
        title="Delete Account"
        message="Are you absolutely sure? All your posts, comments, and data will be permanently deleted."
        onConfirm={handleDeleteAccount}
        onCancel={() => setDeleteModal(false)}
        loading={deleting}
        danger
      />
    </div>
  );
}
