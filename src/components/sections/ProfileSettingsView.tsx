import React, { useState, useEffect, useMemo } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { User, UserSession } from '../../types';
import {
  User as UserIcon,
  Shield,
  KeyRound,
  Smartphone,
  Laptop,
  Monitor,
  Tablet,
  Globe,
  Clock,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Eye,
  EyeOff,
  MapPin,
  RefreshCw,
  Search,
  Copy,
  Check,
  ShieldCheck,
  Activity,
  Radio,
  Server
} from 'lucide-react';

export const ProfileSettingsView: React.FC = () => {
  const {
    showToast,
    refreshGlobalState,
    authUser,
    setIsAuthModalOpen,
    sendPasswordReset,
    sendVerificationEmail,
    logout
  } = useSettings();
  const [profile, setProfile] = useState<User | null>(null);
  const [originalProfile, setOriginalProfile] = useState<User | null>(null);
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [activeTab, setActiveTab] = useState<'profile' | 'sessions'>('profile');
  const [isSendingReset, setIsSendingReset] = useState(false);
  const [isSendingVerify, setIsSendingVerify] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Sessions Dashboard State
  const [sessionSearchQuery, setSessionSearchQuery] = useState('');
  const [selectedDeviceFilter, setSelectedDeviceFilter] = useState<'all' | 'desktop' | 'laptop' | 'mobile' | 'tablet'>('all');
  const [isRefreshingSessions, setIsRefreshingSessions] = useState(false);
  const [sessionToTerminate, setSessionToTerminate] = useState<UserSession | null>(null);
  const [isTerminatingSession, setIsTerminatingSession] = useState(false);
  const [showTerminateAllModal, setShowTerminateAllModal] = useState(false);
  const [isTerminatingAll, setIsTerminatingAll] = useState(false);
  const [copiedIp, setCopiedIp] = useState<string | null>(null);

  useEffect(() => {
    loadProfileAndSessions();
  }, []);

  const loadProfileAndSessions = async () => {
    try {
      const user = await apiFetch<User>('/settings/profile');
      const sess = await apiFetch<UserSession[]>('/settings/profile/sessions');
      setProfile(user);
      setOriginalProfile(user);
      setSessions(sess);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleRefreshSessions = async () => {
    setIsRefreshingSessions(true);
    try {
      const sess = await apiFetch<UserSession[]>('/settings/profile/sessions');
      setSessions(sess);
      showToast('✓ Active sessions list refreshed.', 'info');
    } catch (err: any) {
      showToast(err.message || 'Failed to refresh sessions', 'error');
    } finally {
      setIsRefreshingSessions(false);
    }
  };

  const handleChange = (field: keyof User, value: any) => {
    if (!profile) return;
    const updated = { ...profile, [field]: value };
    setProfile(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalProfile));
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleChange('avatarUrl', reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = async () => {
    if (!profile) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/profile', {
        method: 'PUT',
        body: JSON.stringify(profile)
      });
      await refreshGlobalState();
      setOriginalProfile(profile);
      setIsDirty(false);
      showToast('✓ Profile updated successfully.');
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    if (newPassword.length < 8) {
      showToast('Password must be at least 8 characters long.', 'error');
      return;
    }

    setIsChangingPassword(true);
    try {
      await apiFetch('/settings/profile/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
      });
      showToast('✓ Password changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      showToast(err.message || 'Failed to update password', 'error');
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleTerminateSingleSession = async (session: UserSession) => {
    setIsTerminatingSession(true);
    try {
      await apiFetch(`/settings/profile/sessions/${session.id}`, { method: 'DELETE' });
      setSessions(prev =>
        prev.map(s => (s.id === session.id ? { ...s, status: 'terminated' } : s))
      );
      showToast(`✓ Session on ${session.device} has been terminated.`);
      setSessionToTerminate(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to terminate session', 'error');
    } finally {
      setIsTerminatingSession(false);
    }
  };

  const handleTerminateAllSessions = async () => {
    setIsTerminatingAll(true);
    try {
      await apiFetch('/settings/profile/sessions/terminate-all', { method: 'POST' });
      setSessions(prev =>
        prev.map(s => (!s.isCurrent ? { ...s, status: 'terminated' } : s))
      );
      showToast('✓ All other device sessions terminated.');
      setShowTerminateAllModal(false);
    } catch (err: any) {
      showToast(err.message || 'Failed to terminate other sessions', 'error');
    } finally {
      setIsTerminatingAll(false);
    }
  };

  const handleCopyIp = (ip: string) => {
    navigator.clipboard.writeText(ip);
    setCopiedIp(ip);
    showToast(`Copied IP ${ip} to clipboard`, 'info');
    setTimeout(() => setCopiedIp(null), 2000);
  };

  const getDeviceIcon = (deviceStr: string, osStr: string) => {
    const d = (deviceStr + ' ' + osStr).toLowerCase();
    if (d.includes('ipad') || d.includes('tablet')) {
      return <Tablet className="w-4 h-4 text-purple-400" />;
    }
    if (d.includes('iphone') || d.includes('android') || d.includes('mobile') || d.includes('phone')) {
      return <Smartphone className="w-4 h-4 text-emerald-400" />;
    }
    if (d.includes('macbook') || d.includes('thinkpad') || d.includes('laptop') || d.includes('notebook')) {
      return <Laptop className="w-4 h-4 text-blue-400" />;
    }
    if (d.includes('workstation') || d.includes('server') || d.includes('terminal')) {
      return <Server className="w-4 h-4 text-amber-400" />;
    }
    return <Monitor className="w-4 h-4 text-indigo-400" />;
  };

  const getDeviceTypeCategory = (deviceStr: string, osStr: string): 'desktop' | 'laptop' | 'mobile' | 'tablet' => {
    const d = (deviceStr + ' ' + osStr).toLowerCase();
    if (d.includes('ipad') || d.includes('tablet')) return 'tablet';
    if (d.includes('iphone') || d.includes('android') || d.includes('mobile') || d.includes('phone')) return 'mobile';
    if (d.includes('macbook') || d.includes('thinkpad') || d.includes('laptop') || d.includes('notebook')) return 'laptop';
    return 'desktop';
  };

  const formatRelativeTime = (isoString: string) => {
    try {
      const diffMs = Date.now() - new Date(isoString).getTime();
      const diffSec = Math.floor(diffMs / 1000);
      const diffMin = Math.floor(diffSec / 60);
      const diffHr = Math.floor(diffMin / 60);
      const diffDays = Math.floor(diffHr / 24);

      if (diffSec < 60) return 'Active just now';
      if (diffMin < 60) return `${diffMin} min${diffMin > 1 ? 's' : ''} ago`;
      if (diffHr < 24) return `${diffHr} hr${diffHr > 1 ? 's' : ''} ago`;
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } catch {
      return isoString;
    }
  };

  // Filtered Sessions
  const filteredSessions = useMemo(() => {
    return sessions.filter(sess => {
      const category = getDeviceTypeCategory(sess.device, sess.os);
      if (selectedDeviceFilter !== 'all' && category !== selectedDeviceFilter) {
        return false;
      }
      if (!sessionSearchQuery.trim()) return true;
      const q = sessionSearchQuery.toLowerCase();
      return (
        sess.device.toLowerCase().includes(q) ||
        sess.browser.toLowerCase().includes(q) ||
        sess.os.toLowerCase().includes(q) ||
        sess.location.toLowerCase().includes(q) ||
        sess.ipAddress.toLowerCase().includes(q)
      );
    });
  }, [sessions, selectedDeviceFilter, sessionSearchQuery]);

  const activeSessionsCount = sessions.filter(s => s.status === 'active').length;
  const currentSession = sessions.find(s => s.isCurrent);
  const uniqueLocations = Array.from(new Set(sessions.filter(s => s.status === 'active').map(s => s.location)));

  // Password strength calculation
  const getPasswordStrength = () => {
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[^A-Za-z0-9]/.test(newPassword)) score++;
    return score;
  };

  const passwordScore = getPasswordStrength();

  if (!profile) return <div className="p-8 text-center text-slate-500">Loading user profile...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="My Profile & Security"
        description="Manage enterprise operator credentials, avatar, multi-factor authentication, and monitor active device logins."
        badge="Personal Operator Workspace"
        updatedAt={profile.updatedAt}
        onSave={handleSaveProfile}
        onReset={() => { setProfile(originalProfile); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      {/* Top View Toggle / Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="tab-btn-profile"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <UserIcon className="w-4 h-4" />
            <span>Profile & Credentials</span>
          </button>
          <button
            type="button"
            id="tab-btn-sessions"
            onClick={() => setActiveTab('sessions')}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
              activeTab === 'sessions'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Active Sessions Dashboard</span>
            <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full ${
              activeTab === 'sessions' ? 'bg-blue-800 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
            }`}>
              {activeSessionsCount}
            </span>
          </button>
        </div>

        {activeTab === 'sessions' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              id="refresh-sessions-btn"
              onClick={handleRefreshSessions}
              disabled={isRefreshingSessions}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
              title="Refresh active logins"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingSessions ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              type="button"
              id="terminate-all-btn"
              onClick={() => setShowTerminateAllModal(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Terminate Other Sessions</span>
            </button>
          </div>
        )}
      </div>

      {activeTab === 'profile' ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Avatar & Basic Info */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col items-center text-center">
              <div className="relative group w-24 h-24 mb-4">
                <img
                  src={profile.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                  alt="Avatar"
                  referrerPolicy="no-referrer"
                  className="w-24 h-24 rounded-full object-cover ring-4 ring-blue-500/20 shadow-md"
                />
                <label className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-full cursor-pointer transition-opacity text-white">
                  <Upload className="w-5 h-5" />
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
                </label>
              </div>

              <h2 className="text-base font-bold text-slate-900 dark:text-white">{profile.fullName}</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">@{profile.username}</p>
              <div className="mt-2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                <Shield className="w-3.5 h-3.5" />
                <span>{profile.designation} • {profile.department}</span>
              </div>

              <div className="w-full border-t border-slate-100 dark:border-slate-800 mt-5 pt-4 text-left space-y-2 text-xs">
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Account Status:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold uppercase">{profile.status}</span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>2FA Protection:</span>
                  <span className={profile.twoFactorEnabled ? 'text-emerald-500 font-semibold' : 'text-amber-500 font-semibold'}>
                    {profile.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Active Sessions:</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {activeSessionsCount} Device{activeSessionsCount > 1 ? 's' : ''}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-400">
                  <span>Last Login:</span>
                  <span className="font-mono text-[11px]">{new Date(profile.lastLogin).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* 2FA Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-blue-500" />
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white">Two-Factor Authentication</h3>
                </div>
                <input
                  type="checkbox"
                  id="two-factor-toggle"
                  checked={profile.twoFactorEnabled}
                  onChange={(e) => handleChange('twoFactorEnabled', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded cursor-pointer"
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enforces time-based one-time password (TOTP) verification on every sign-in across all browser clients.
              </p>
            </div>

            {/* Quick Link to Sessions */}
            <div className="bg-gradient-to-r from-blue-900/20 to-indigo-900/20 rounded-xl border border-blue-800/30 p-4 shadow-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
                  Active Logins: {activeSessionsCount}
                </span>
                <button
                  type="button"
                  onClick={() => setActiveTab('sessions')}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 underline cursor-pointer"
                >
                  Manage Sessions →
                </button>
              </div>
              <p className="text-[11px] text-slate-400">
                You are currently signed in on {currentSession?.device || 'this browser'} in {currentSession?.location || 'Dhaka'}.
              </p>
            </div>
          </div>

          {/* Right 2 Columns: Personal Details & Password */}
          <div className="lg:col-span-2 space-y-6">
            {/* Profile Form */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                <UserIcon className="w-4 h-4 text-blue-500" />
                Personal Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="profile-fullname-input"
                    value={profile.fullName}
                    onChange={(e) => handleChange('fullName', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Username <span className="text-slate-400 font-normal">(Immutable)</span>
                  </label>
                  <input
                    type="text"
                    id="profile-username-input"
                    disabled
                    value={profile.username}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 text-slate-500 font-mono cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Official Email Address <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    id="profile-email-input"
                    value={profile.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="text"
                    id="profile-mobile-input"
                    value={profile.mobile}
                    onChange={(e) => handleChange('mobile', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Designation</label>
                  <input
                    type="text"
                    id="profile-designation-input"
                    value={profile.designation}
                    onChange={(e) => handleChange('designation', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Department</label>
                  <input
                    type="text"
                    id="profile-department-input"
                    value={profile.department}
                    onChange={(e) => handleChange('department', e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Firebase Authentication & Identity Management Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    Firebase Authentication & Security Provider
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                  <span>{authUser ? 'Firebase Connected' : 'Guest Operator'}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                  <span className="text-slate-400 text-[11px] font-semibold uppercase">Auth Provider Email</span>
                  <div className="font-mono text-slate-800 dark:text-slate-200 font-bold truncate">
                    {authUser?.email || profile.email}
                  </div>
                  <div className="flex items-center gap-1 text-[11px]">
                    <span className="text-slate-400">Email Verified:</span>
                    <span className={authUser?.emailVerified ? 'text-emerald-500 font-bold' : 'text-amber-500 font-bold'}>
                      {authUser?.emailVerified ? 'Yes (Verified)' : 'Unverified / Local'}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700/60 space-y-1.5">
                  <span className="text-slate-400 text-[11px] font-semibold uppercase">Firebase UID / ID Token</span>
                  <div className="font-mono text-slate-800 dark:text-slate-200 font-bold truncate text-[11px]">
                    {authUser?.uid || 'fb-uid-sarah-jenkins-hq'}
                  </div>
                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <span>Provider:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {authUser?.providerData[0]?.providerId === 'google.com' ? 'Google Workspace OAuth' : 'Password / Token'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  id="profile-open-auth-modal-btn"
                  onClick={() => setIsAuthModalOpen(true)}
                  className="px-3.5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{authUser ? 'Switch / Manage Account' : 'Sign In via Firebase'}</span>
                </button>

                {authUser && !authUser.emailVerified && (
                  <button
                    type="button"
                    disabled={isSendingVerify}
                    id="profile-send-verify-btn"
                    onClick={async () => {
                      setIsSendingVerify(true);
                      try {
                        await sendVerificationEmail();
                      } catch (err: any) {
                        showToast(err.message, 'error');
                      } finally {
                        setIsSendingVerify(false);
                      }
                    }}
                    className="px-3 py-2 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isSendingVerify ? 'Sending...' : 'Send Verification Email'}</span>
                  </button>
                )}

                <button
                  type="button"
                  disabled={isSendingReset}
                  id="profile-reset-link-btn"
                  onClick={async () => {
                    setIsSendingReset(true);
                    try {
                      const targetEmail = authUser?.email || profile.email;
                      await sendPasswordReset(targetEmail);
                    } catch (err: any) {
                      showToast(err.message, 'error');
                    } finally {
                      setIsSendingReset(false);
                    }
                  }}
                  className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{isSendingReset ? 'Dispatching...' : 'Dispatch Firebase Password Reset'}</span>
                </button>
              </div>
            </div>

            {/* Change Password Form */}
            <form onSubmit={handleChangePassword} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-emerald-500" />
                Change Password
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Current Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      id="current-password-input"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none pr-8"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    New Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="new-password-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="confirm-password-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              {/* Password Strength indicator */}
              {newPassword && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">Password Complexity:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {passwordScore <= 1 ? 'Weak' : passwordScore === 2 ? 'Fair' : passwordScore === 3 ? 'Good' : 'Strong'}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                    <div
                      className={`h-full transition-all duration-300 ${
                        passwordScore <= 1
                          ? 'w-1/4 bg-rose-500'
                          : passwordScore === 2
                          ? 'w-2/4 bg-amber-500'
                          : passwordScore === 3
                          ? 'w-3/4 bg-blue-500'
                          : 'w-full bg-emerald-500'
                      }`}
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  id="update-password-submit-btn"
                  disabled={isChangingPassword || !currentPassword || !newPassword}
                  className="px-4 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 dark:bg-blue-600 dark:hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isChangingPassword ? 'Updating Password...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* ================= ACTIVE SESSIONS DASHBOARD ================= */
        <div className="space-y-6">
          {/* Dashboard Summary Statistics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Active Logins</span>
                <span className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                  <Radio className="w-4 h-4 animate-pulse" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">{activeSessionsCount}</span>
                <span className="text-xs text-emerald-500 font-medium">Online</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Across multiple operator devices</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">This Device</span>
                <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2 truncate">
                <span className="text-sm font-bold text-slate-900 dark:text-white block truncate">
                  {currentSession?.browser || 'Web Browser'}
                </span>
                <span className="text-xs font-mono text-emerald-400 block truncate">
                  {currentSession?.ipAddress || '103.145.112.45'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Verified TLS 1.3 session</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Geolocations</span>
                <span className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                  <MapPin className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-900 dark:text-white">{uniqueLocations.length}</span>
                <span className="text-xs text-slate-500">Cities</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1 truncate">{uniqueLocations.join(', ')}</p>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">Session Policy</span>
                <span className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
                  <ShieldCheck className="w-4 h-4" />
                </span>
              </div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-sm font-bold text-slate-900 dark:text-white">Idle Timeout</span>
                <span className="text-xs font-mono text-amber-500">60 mins</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Automated inactive token expiry</p>
            </div>
          </div>

          {/* Search, Filters & Controls Bar */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 shadow-xs space-y-3">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              {/* Search input */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  id="session-search-input"
                  placeholder="Search by IP, city location, device, OS, browser..."
                  value={sessionSearchQuery}
                  onChange={(e) => setSessionSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Device category filter buttons */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                <button
                  type="button"
                  id="filter-all"
                  onClick={() => setSelectedDeviceFilter('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selectedDeviceFilter === 'all'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  All ({sessions.length})
                </button>
                <button
                  type="button"
                  id="filter-desktop"
                  onClick={() => setSelectedDeviceFilter('desktop')}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selectedDeviceFilter === 'desktop'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Workstations</span>
                </button>
                <button
                  type="button"
                  id="filter-laptop"
                  onClick={() => setSelectedDeviceFilter('laptop')}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selectedDeviceFilter === 'laptop'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>Laptops</span>
                </button>
                <button
                  type="button"
                  id="filter-mobile"
                  onClick={() => setSelectedDeviceFilter('mobile')}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selectedDeviceFilter === 'mobile'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Smartphones</span>
                </button>
                <button
                  type="button"
                  id="filter-tablet"
                  onClick={() => setSelectedDeviceFilter('tablet')}
                  className={`flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                    selectedDeviceFilter === 'tablet'
                      ? 'bg-slate-900 dark:bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  <Tablet className="w-3.5 h-3.5" />
                  <span>Tablets</span>
                </button>
              </div>
            </div>
          </div>

          {/* Active Sessions List Cards */}
          <div className="space-y-3">
            {filteredSessions.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-500">
                <Laptop className="w-8 h-8 mx-auto mb-2 text-slate-400 opacity-60" />
                <p className="text-sm font-medium">No sessions match your filter criteria.</p>
                <button
                  type="button"
                  onClick={() => { setSelectedDeviceFilter('all'); setSessionSearchQuery(''); }}
                  className="mt-3 text-xs text-blue-500 hover:underline cursor-pointer"
                >
                  Reset search & filters
                </button>
              </div>
            ) : (
              filteredSessions.map(sess => {
                const isTerminated = sess.status === 'terminated';
                return (
                  <div
                    key={sess.id}
                    id={`session-card-${sess.id}`}
                    className={`rounded-xl border p-4.5 transition-all shadow-xs ${
                      sess.isCurrent
                        ? 'bg-gradient-to-r from-blue-50/70 to-indigo-50/40 dark:from-blue-950/40 dark:to-slate-900 border-blue-300 dark:border-blue-700/80 ring-1 ring-blue-500/20'
                        : isTerminated
                        ? 'bg-slate-100/60 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      {/* Left: Device Icon & Core Metadata */}
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className={`p-2.5 rounded-xl border flex-shrink-0 mt-0.5 ${
                          sess.isCurrent
                            ? 'bg-blue-500/10 border-blue-500/30'
                            : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                        }`}>
                          {getDeviceIcon(sess.device, sess.os)}
                        </div>

                        <div className="space-y-1.5 min-w-0">
                          {/* Title & Status Badges */}
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {sess.device}
                            </h4>

                            {sess.isCurrent ? (
                              <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Current Session
                              </span>
                            ) : isTerminated ? (
                              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                Terminated / Expired
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-300 border border-blue-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                                Active Online
                              </span>
                            )}

                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                              {sess.os}
                            </span>
                          </div>

                          {/* Browser & IP & Location details */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300">
                              <Globe className="w-3.5 h-3.5 text-slate-400" />
                              {sess.browser}
                            </span>

                            <span className="flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-rose-400" />
                              {sess.location}
                            </span>

                            <button
                              type="button"
                              onClick={() => handleCopyIp(sess.ipAddress)}
                              className="flex items-center gap-1 font-mono text-[11px] text-slate-600 dark:text-slate-300 hover:text-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer"
                              title="Click to copy IP Address"
                            >
                              <span>{sess.ipAddress}</span>
                              {copiedIp === sess.ipAddress ? (
                                <Check className="w-3 h-3 text-emerald-500" />
                              ) : (
                                <Copy className="w-3 h-3 text-slate-400 hover:text-slate-200" />
                              )}
                            </button>
                          </div>

                          {/* Activity & Login Times */}
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-slate-500" />
                              Signed in: {new Date(sess.loginTime).toLocaleString()}
                            </span>
                            <span className="text-slate-500">•</span>
                            <span className="text-slate-500 font-medium">
                              Last Activity: <span className="text-slate-700 dark:text-slate-300 font-semibold">{formatRelativeTime(sess.lastActiveTime)}</span>
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Individual Action Buttons */}
                      <div className="flex items-center gap-2 self-end lg:self-center shrink-0">
                        {sess.isCurrent ? (
                          <div className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/60 rounded-lg border border-emerald-200 dark:border-emerald-800 select-none">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>This Device</span>
                          </div>
                        ) : isTerminated ? (
                          <span className="text-xs text-slate-500 italic px-2 py-1">Revoked</span>
                        ) : (
                          <button
                            type="button"
                            id={`terminate-btn-${sess.id}`}
                            onClick={() => setSessionToTerminate(sess)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:text-white bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-600 dark:hover:bg-rose-600 border border-rose-200 dark:border-rose-800 hover:border-rose-600 rounded-lg transition-colors cursor-pointer"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>Terminate Session</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ================= MODAL: TERMINATE INDIVIDUAL SESSION ================= */}
      {sessionToTerminate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-500">
              <div className="w-10 h-10 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Terminate Active Session?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">This will immediately revoke access for this client.</p>
              </div>
            </div>

            <div className="bg-slate-50 dark:bg-slate-800/60 rounded-lg p-3.5 text-xs space-y-2 border border-slate-200 dark:border-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Device:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">{sessionToTerminate.device}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Operating System:</span>
                <span className="text-slate-700 dark:text-slate-300">{sessionToTerminate.os}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">IP Address:</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{sessionToTerminate.ipAddress}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="text-slate-700 dark:text-slate-300">{sessionToTerminate.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Last Active:</span>
                <span className="text-slate-700 dark:text-slate-300">{formatRelativeTime(sessionToTerminate.lastActiveTime)}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              The user on this device will be logged out and will need to re-authenticate with their credentials and two-factor code.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                id="cancel-terminate-modal-btn"
                onClick={() => setSessionToTerminate(null)}
                disabled={isTerminatingSession}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-terminate-modal-btn"
                onClick={() => handleTerminateSingleSession(sessionToTerminate)}
                disabled={isTerminatingSession}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isTerminatingSession ? 'Terminating...' : 'Revoke Access'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: TERMINATE ALL OTHER SESSIONS ================= */}
      {showTerminateAllModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-500">
              <div className="w-10 h-10 rounded-full bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Terminate All Other Sessions?</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Revoke all active logins except this current browser.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-300">
              This action will immediately log out all other workstations, mobile apps, and tablets across all locations. Only your current session on <strong className="text-slate-900 dark:text-white">{currentSession?.device || 'this browser'}</strong> will remain active.
            </p>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                id="cancel-terminate-all-modal-btn"
                onClick={() => setShowTerminateAllModal(false)}
                disabled={isTerminatingAll}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="confirm-terminate-all-modal-btn"
                onClick={handleTerminateAllSessions}
                disabled={isTerminatingAll}
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{isTerminatingAll ? 'Terminating All...' : 'Terminate All Others'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <SaveActionBanner
        isDirty={isDirty}
        onSave={handleSaveProfile}
        onCancel={() => { setProfile(originalProfile); setIsDirty(false); }}
        isSaving={isSaving}
      />
    </div>
  );
};
