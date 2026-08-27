import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { BackupJob } from '../../types';
import {
  Database,
  Download,
  RotateCcw,
  Cloud,
  HardDrive,
  CheckCircle2,
  Clock,
  Play,
  ShieldAlert,
  Server,
  Layers,
  Sparkles
} from 'lucide-react';

export const BackupRestoreView: React.FC = () => {
  const { showToast } = useSettings();
  const [backups, setBackups] = useState<BackupJob[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isTriggering, setIsTriggering] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    loadBackups();
  }, []);

  const loadBackups = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<BackupJob[]>('/settings/backups');
      setBackups(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTriggerBackup = async () => {
    setIsTriggering(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string; backup: BackupJob }>('/settings/backups/trigger', {
        method: 'POST'
      });
      showToast(`✓ On-Demand Backup Completed: ${res.backup?.fileName || 'snapshot generated'}`);
      loadBackups();
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsTriggering(false);
    }
  };

  const handleRestore = async (backup: BackupJob) => {
    const confirmation = window.prompt(
      `CRITICAL ACTION: Restoring this database snapshot will overwrite all current system data with state from ${backup.timestamp}.\nType "RESTORE" to confirm:`
    );
    if (confirmation !== 'RESTORE') {
      showToast('Restore aborted.');
      return;
    }

    setRestoringId(backup.id);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(`/settings/backups/${backup.id}/restore`, {
        method: 'POST'
      });
      showToast(`✓ Database snapshot restored: ${res.message}`);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Automated Backups, Cloud Storage & Disaster Recovery"
        description="Configure automated cron snapshots, AWS S3 / Google Cloud Storage multi-region replication, and point-in-time database restoration."
        badge="Disaster Recovery"
        actions={
          <button
            onClick={handleTriggerBackup}
            disabled={isTriggering}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{isTriggering ? 'Creating Snapshot...' : 'Take Immediate Backup'}</span>
          </button>
        }
      />

      {/* Snapshot Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">Cloud Storage Target</span>
            <strong className="text-sm text-slate-900 dark:text-white">AWS S3 (ap-south-1)</strong>
            <span className="text-[11px] text-emerald-600 block flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3 h-3" /> Encrypted (AES-256)
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">Automated Schedule</span>
            <strong className="text-sm text-slate-900 dark:text-white">Daily at 03:00 AM UTC</strong>
            <span className="text-[11px] text-slate-500 block">30 Days Retention Window</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
            <HardDrive className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">Total Available Snapshots</span>
            <strong className="text-sm text-slate-900 dark:text-white">{backups.length} Archives</strong>
            <span className="text-[11px] text-slate-500 block">PostgreSQL + MikroTik DB</span>
          </div>
        </div>
      </div>

      {/* Snapshots Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-blue-500" />
            Backup Snapshot Catalog
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Backup Archive File</th>
                <th className="py-3 px-4">Created Timestamp</th>
                <th className="py-3 px-4">File Size</th>
                <th className="py-3 px-4">Backup Type</th>
                <th className="py-3 px-4">Destination</th>
                <th className="py-3 px-4">Integrity Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {backups.map(b => (
                <tr key={b.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                    {b.fileName}
                  </td>
                  <td className="py-3 px-4 text-slate-500">
                    {new Date(b.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono font-semibold">
                    {b.fileSizeBytes}
                  </td>
                  <td className="py-3 px-4 font-semibold capitalize">
                    {b.backupType}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                    {b.storageLocation}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => showToast(`Downloading ${b.fileName}...`)}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download</span>
                      </button>

                      <button
                        onClick={() => handleRestore(b)}
                        disabled={restoringId === b.id}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 hover:bg-rose-100 border border-rose-200 dark:border-rose-800 transition-colors disabled:opacity-50"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>{restoringId === b.id ? 'Restoring...' : 'Restore'}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
