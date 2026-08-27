import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { BandwidthProfile } from '../../types';
import {
  Sliders,
  Plus,
  Edit2,
  Trash2,
  Zap,
  ArrowDown,
  ArrowUp,
  Activity,
  X
} from 'lucide-react';

export const BandwidthView: React.FC = () => {
  const { showToast } = useSettings();
  const [profiles, setProfiles] = useState<BandwidthProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<Partial<BandwidthProfile> | null>(null);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<BandwidthProfile[]>('/settings/bandwidth');
      setProfiles(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile?.profileName || !editingProfile?.downloadLimit || !editingProfile?.uploadLimit) {
      showToast('Profile name, download limit, and upload limit are required', 'error');
      return;
    }

    try {
      if (editingProfile.id) {
        await apiFetch(`/settings/bandwidth/${editingProfile.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingProfile)
        });
        showToast('✓ Bandwidth profile updated.');
      } else {
        await apiFetch('/settings/bandwidth', {
          method: 'POST',
          body: JSON.stringify(editingProfile)
        });
        showToast('✓ New Bandwidth QoS profile created.');
      }
      setIsModalOpen(false);
      setEditingProfile(null);
      loadProfiles();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteProfile = async (p: BandwidthProfile) => {
    if (!window.confirm(`Delete QoS profile "${p.profileName}"?`)) return;
    try {
      await apiFetch(`/settings/bandwidth/${p.id}`, { method: 'DELETE' });
      showToast(`Profile "${p.profileName}" removed.`);
      loadProfiles();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Bandwidth Profiles & QoS Queues"
        description="Configure MikroTik Simple Queue and PCQ tree limits, burst speed windows, burst thresholds, and packet priority rules."
        badge="Quality of Service (QoS)"
        actions={
          <button
            onClick={() => {
              setEditingProfile({
                profileName: '',
                downloadLimit: '25M',
                uploadLimit: '25M',
                burstDownloadLimit: '35M',
                burstUploadLimit: '35M',
                burstThresholdDownload: '20M',
                burstThresholdUpload: '20M',
                burstTimeSeconds: 16,
                queueType: 'PCQ',
                priority: 8,
                isDefault: false
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Profile</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {profiles.map(p => (
          <div
            key={p.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-blue-500" />
                    {p.profileName}
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Queue: {p.queueType} • Priority {p.priority}
                  </span>
                </div>
                {p.isDefault && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                    Default
                  </span>
                )}
              </div>

              {/* Limits */}
              <div className="grid grid-cols-2 gap-2 my-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                <div className="flex items-center gap-2">
                  <ArrowDown className="w-4 h-4 text-emerald-500" />
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Down Rate</span>
                    <span className="font-bold text-slate-900 dark:text-white">{p.downloadLimit}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ArrowUp className="w-4 h-4 text-blue-500" />
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Up Rate</span>
                    <span className="font-bold text-slate-900 dark:text-white">{p.uploadLimit}</span>
                  </div>
                </div>
              </div>

              {/* Burst Information */}
              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Burst Ceiling:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    {p.burstDownloadLimit} / {p.burstUploadLimit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Burst Threshold:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    {p.burstThresholdDownload} / {p.burstThresholdUpload}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Burst Window:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{p.burstTimeSeconds}s</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                onClick={() => {
                  setEditingProfile(p);
                  setIsModalOpen(true);
                }}
                className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteProfile(p)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingProfile.id ? `Edit Profile: ${editingProfile.profileName}` : 'Create QoS Bandwidth Profile'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Profile Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProfile.profileName || ''}
                    onChange={(e) => setEditingProfile({ ...editingProfile, profileName: e.target.value })}
                    placeholder="e.g. Fiber-Premium-30M"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Max Download Rate (e.g. 30M) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProfile.downloadLimit || ''}
                    onChange={(e) => setEditingProfile({ ...editingProfile, downloadLimit: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Max Upload Rate (e.g. 30M) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProfile.uploadLimit || ''}
                    onChange={(e) => setEditingProfile({ ...editingProfile, uploadLimit: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Burst Download (e.g. 45M)
                  </label>
                  <input
                    type="text"
                    value={editingProfile.burstDownloadLimit || ''}
                    onChange={(e) => setEditingProfile({ ...editingProfile, burstDownloadLimit: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Burst Upload (e.g. 45M)
                  </label>
                  <input
                    type="text"
                    value={editingProfile.burstUploadLimit || ''}
                    onChange={(e) => setEditingProfile({ ...editingProfile, burstUploadLimit: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Queue Discipline</label>
                  <select
                    value={editingProfile.queueType || 'PCQ'}
                    onChange={(e) => setEditingProfile({ ...editingProfile, queueType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="PCQ">PCQ (Per Connection Queue - Fair Distribution)</option>
                    <option value="SFQ">SFQ (Stochastic Fairness Queueing)</option>
                    <option value="RED">RED (Random Early Detection)</option>
                    <option value="FIFO">FIFO (First-In First-Out)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Priority (1-8)</label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={editingProfile.priority || 8}
                    onChange={(e) => setEditingProfile({ ...editingProfile, priority: parseInt(e.target.value) || 8 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
