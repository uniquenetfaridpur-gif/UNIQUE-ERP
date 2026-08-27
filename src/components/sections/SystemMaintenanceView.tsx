import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { SystemMaintenanceSettings } from '../../types';
import {
  Wrench,
  AlertTriangle,
  Flame,
  Trash2,
  Cpu,
  Database,
  Activity,
  CheckCircle2,
  RefreshCw
} from 'lucide-react';

export const SystemMaintenanceView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<SystemMaintenanceSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<SystemMaintenanceSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isFlushingCache, setIsFlushingCache] = useState(false);
  const [isCleaningLogs, setIsCleaningLogs] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<SystemMaintenanceSettings>('/settings/system-maintenance');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof SystemMaintenanceSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleFlushCache = async () => {
    setIsFlushingCache(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>('/settings/system-maintenance/flush-cache', {
        method: 'POST'
      });
      showToast(`✓ Redis Memory Cache Cleared: ${res.message}`);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsFlushingCache(false);
    }
  };

  const handleCleanLogs = async () => {
    if (!window.confirm('Delete historical system logs older than 90 days?')) return;
    setIsCleaningLogs(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>('/settings/system-maintenance/clean-logs', {
        method: 'POST'
      });
      showToast(`✓ Database Logs Cleaned: ${res.message}`);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsCleaningLogs(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/system-maintenance', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ System maintenance parameters saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading maintenance configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="System Maintenance & Runtime Operations"
        description="Toggle emergency application maintenance mode, configure IP bypass allowlists, purge Redis cache stores, and rotate execution logs."
        badge="DevOps Operations"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Maintenance Mode Switch */}
        <div className={`rounded-xl border p-5 shadow-xs space-y-4 ${
          settings.maintenanceMode
            ? 'bg-amber-500/5 border-amber-500/30'
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
        }`}>
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-500" />
              Application Maintenance Mode
            </h3>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.maintenanceMode}
                onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-slate-600 peer-checked:bg-amber-500"></div>
            </label>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Custom Subscriber Outage Notice
              </label>
              <textarea
                rows={2}
                value={settings.maintenanceMessage}
                onChange={(e) => handleChange('maintenanceMessage', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Admin IP Bypass Allowlist (Comma separated)
              </label>
              <input
                type="text"
                value={settings.allowedIps}
                onChange={(e) => handleChange('allowedIps', e.target.value)}
                placeholder="103.14.24.1, 192.168.1.0/24"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Cache & DB Maintenance Actions */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Activity className="w-4 h-4 text-blue-500" />
            Cache Invalidation & Log Rotation
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <strong className="text-slate-900 dark:text-white block">Redis Application Cache</strong>
                <span className="text-[11px] text-slate-500">Flush in-memory session keys, package cache, and query caches.</span>
              </div>
              <button
                type="button"
                onClick={handleFlushCache}
                disabled={isFlushingCache}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs flex items-center gap-1 transition-colors disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{isFlushingCache ? 'Flushing...' : 'Flush Cache'}</span>
              </button>
            </div>

            <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <strong className="text-slate-900 dark:text-white block">Historical Log Pruning</strong>
                <span className="text-[11px] text-slate-500">Purge stale API logs and telemetry events older than 90 days.</span>
              </div>
              <button
                type="button"
                onClick={handleCleanLogs}
                disabled={isCleaningLogs}
                className="px-3 py-1.5 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isCleaningLogs ? 'Purging...' : 'Prune Logs'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <SaveActionBanner
        isDirty={isDirty}
        onSave={handleSave}
        onCancel={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
      />
    </div>
  );
};
