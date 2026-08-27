import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { SecuritySettings, SecurityActivityLog } from '../../types';
import {
  ShieldAlert,
  KeyRound,
  Lock,
  Smartphone,
  Globe,
  Activity,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock
} from 'lucide-react';

export const SecuritySettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<SecuritySettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<SecuritySettings | null>(null);
  const [logs, setLogs] = useState<SecurityActivityLog[]>([]);
  const [newIpRange, setNewIpRange] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const s = await apiFetch<SecuritySettings>('/settings/security');
      const l = await apiFetch<SecurityActivityLog[]>('/settings/security/logs');
      setSettings(s);
      setOriginalSettings(s);
      setLogs(l);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof SecuritySettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleAddIp = () => {
    if (!newIpRange.trim() || !settings) return;
    const updatedRanges = [...settings.allowedIpRanges, newIpRange.trim()];
    handleChange('allowedIpRanges', updatedRanges);
    setNewIpRange('');
  };

  const handleRemoveIp = (ip: string) => {
    if (!settings) return;
    const updatedRanges = settings.allowedIpRanges.filter(item => item !== ip);
    handleChange('allowedIpRanges', updatedRanges);
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/security', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ Security policy updated successfully.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading security policies...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Security Policies, 2FA & Access Control"
        description="Configure enterprise authentication standards, password complexity policies, IP whitelisting, and inspect security telemetry."
        badge="Zero-Trust Enforced"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 1: Password & Complexity Policy */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <KeyRound className="w-4 h-4 text-blue-500" />
            Password Complexity & Expiration
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Minimum Password Length (Characters)
              </label>
              <input
                type="number"
                min={6}
                max={32}
                value={settings.minPasswordLength}
                onChange={(e) => handleChange('minPasswordLength', parseInt(e.target.value) || 8)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              />
            </div>

            <div className="space-y-2 pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.requireUppercase}
                  onChange={(e) => handleChange('requireUppercase', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-slate-700 dark:text-slate-300">Require at least one uppercase letter (A-Z)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.requireNumbers}
                  onChange={(e) => handleChange('requireNumbers', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-slate-700 dark:text-slate-300">Require at least one numeric digit (0-9)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.requireSpecialChars}
                  onChange={(e) => handleChange('requireSpecialChars', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span className="text-slate-700 dark:text-slate-300">Require at least one special character (!@#$%^&*)</span>
              </label>
            </div>

            <div className="pt-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mandatory Password Rotation / Expiration (Days)
              </label>
              <input
                type="number"
                min={0}
                value={settings.passwordExpirationDays}
                onChange={(e) => handleChange('passwordExpirationDays', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
              <span className="text-[10px] text-slate-400">Set to 0 to disable mandatory password rotation.</span>
            </div>
          </div>
        </div>

        {/* Card 2: 2FA & Session Security */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Smartphone className="w-4 h-4 text-emerald-500" />
            2FA & Session Hardening
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg flex items-start gap-3">
              <input
                type="checkbox"
                id="sec-2fa-required"
                checked={settings.twoFactorRequired}
                onChange={(e) => handleChange('twoFactorRequired', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded mt-0.5"
              />
              <div>
                <label htmlFor="sec-2fa-required" className="font-bold text-blue-900 dark:text-blue-200 block cursor-pointer">
                  Enforce Mandatory 2FA for All Staff
                </label>
                <p className="text-[11px] text-blue-700 dark:text-blue-400 mt-0.5">
                  When enabled, all operators must configure an authenticator app before accessing sensitive modules.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Session Idle Timeout (Minutes)
                </label>
                <input
                  type="number"
                  min={5}
                  value={settings.sessionTimeoutMinutes}
                  onChange={(e) => handleChange('sessionTimeoutMinutes', parseInt(e.target.value) || 30)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Remember Me Validity (Days)
                </label>
                <input
                  type="number"
                  min={1}
                  value={settings.rememberMeDurationDays}
                  onChange={(e) => handleChange('rememberMeDurationDays', parseInt(e.target.value) || 14)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Max Failed Login Attempts
                </label>
                <input
                  type="number"
                  min={3}
                  value={settings.loginAttemptLimit}
                  onChange={(e) => handleChange('loginAttemptLimit', parseInt(e.target.value) || 5)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account Lockout Duration (Min)
                </label>
                <input
                  type="number"
                  min={5}
                  value={settings.lockoutDurationMinutes}
                  onChange={(e) => handleChange('lockoutDurationMinutes', parseInt(e.target.value) || 30)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Card 3: IP Restrictions / Whitelist */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-purple-500" />
              IP Address Whitelist & Subnet Restriction
            </h3>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span>Enable IP Restriction:</span>
              <input
                type="checkbox"
                checked={settings.ipRestrictionEnabled}
                onChange={(e) => handleChange('ipRestrictionEnabled', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="e.g. 192.168.1.0/24 or 103.145.10.22"
                value={newIpRange}
                onChange={(e) => setNewIpRange(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <button
                type="button"
                onClick={handleAddIp}
                className="flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add IP / CIDR</span>
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {settings.allowedIpRanges.map(ip => (
                <span
                  key={ip}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-mono border border-slate-200 dark:border-slate-700"
                >
                  <span>{ip}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveIp(ip)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Card 4: Live Security Logs */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Activity className="w-4 h-4 text-rose-500" />
            Security & Authentication Audit Trail
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">User</th>
                  <th className="py-2.5 px-3">IP Address</th>
                  <th className="py-2.5 px-3">Device & Browser</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-3">
                      {log.status === 'success' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Success
                        </span>
                      ) : log.status === 'blocked' ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                          <XCircle className="w-3.5 h-3.5" /> Blocked ({log.reason})
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                          <AlertTriangle className="w-3.5 h-3.5" /> Failed
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-semibold text-slate-900 dark:text-white font-mono">
                      @{log.username}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                      {log.ipAddress}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                      {log.browser} on {log.os} ({log.device})
                    </td>
                    <td className="py-2.5 px-3 text-slate-600 dark:text-slate-400">
                      {log.location}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-slate-500 font-mono text-[11px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
