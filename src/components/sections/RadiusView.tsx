import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { RadiusServer } from '../../types';
import {
  Server,
  KeyRound,
  Play,
  CheckCircle2,
  Shield,
  Eye,
  EyeOff,
  Activity,
  Sliders,
  Check
} from 'lucide-react';

export const RadiusView: React.FC = () => {
  const { showToast } = useSettings();
  const [radius, setRadius] = useState<RadiusServer | null>(null);
  const [originalRadius, setOriginalRadius] = useState<RadiusServer | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    loadRadius();
  }, []);

  const loadRadius = async () => {
    try {
      const data = await apiFetch<RadiusServer>('/settings/radius');
      setRadius(data);
      setOriginalRadius(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof RadiusServer, value: any) => {
    if (!radius) return;
    const updated = { ...radius, [field]: value };
    setRadius(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalRadius));
  };

  const handleTestRadius = async (action: 'auth' | 'acct') => {
    setIsTesting(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string; latencyMs: number }>(
        '/settings/radius/test',
        {
          method: 'POST',
          body: JSON.stringify({ action })
        }
      );
      if (res.success) {
        showToast(`✓ FreeRADIUS Response [${action.toUpperCase()}]: ${res.message} (${res.latencyMs}ms)`);
      } else {
        showToast(`RADIUS Test Failed: ${res.message}`, 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'RADIUS handshake failed', 'error');
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    if (!radius) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/radius', {
        method: 'PUT',
        body: JSON.stringify(radius)
      });
      setOriginalRadius(radius);
      setIsDirty(false);
      showToast('✓ FreeRADIUS AAA settings saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!radius) return <div className="p-8 text-center text-slate-500">Loading RADIUS configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="FreeRADIUS AAA Architecture"
        description="Configure Authentication, Authorization, and Accounting (AAA) server endpoints, shared secrets, NAS identifier, and test socket connectivity."
        badge="AAA Engine"
        updatedAt={radius.updatedAt}
        onSave={handleSave}
        onReset={() => { setRadius(originalRadius); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Status and quick actions */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-500" />
                  Service Health
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                  {radius.status}
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Handles subscriber authentication (Access-Request) and session accounting pulses (Accounting-Request / Interim-Update).
              </p>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between">
                  <span>Host Endpoint:</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{radius.host}</span>
                </div>
                <div className="flex justify-between">
                  <span>Auth Port:</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">{radius.authPort} UDP</span>
                </div>
                <div className="flex justify-between">
                  <span>Acct Port:</span>
                  <span className="font-mono text-purple-600 dark:text-purple-400 font-bold">{radius.acctPort} UDP</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                type="button"
                onClick={() => handleTestRadius('auth')}
                disabled={isTesting}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-colors"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Test Authentication (Port {radius.authPort})</span>
              </button>

              <button
                type="button"
                onClick={() => handleTestRadius('acct')}
                disabled={isTesting}
                className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-200 transition-colors"
              >
                <Activity className="w-3.5 h-3.5" />
                <span>Test Accounting (Port {radius.acctPort})</span>
              </button>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Config Parameters */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-purple-500" />
              AAA Socket & Secret Parameters
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Server Name / Title
                </label>
                <input
                  type="text"
                  value={radius.serverName}
                  onChange={(e) => handleChange('serverName', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Server Host IP / FQDN <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={radius.host}
                  onChange={(e) => handleChange('host', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Authentication UDP Port <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={radius.authPort}
                  onChange={(e) => handleChange('authPort', parseInt(e.target.value) || 1812)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Accounting UDP Port <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  value={radius.acctPort}
                  onChange={(e) => handleChange('acctPort', parseInt(e.target.value) || 1813)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Shared RADIUS Secret <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showSecret ? 'text' : 'password'}
                    value={radius.secretEncrypted}
                    onChange={(e) => handleChange('secretEncrypted', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono pr-8"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSecret(!showSecret)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
                  >
                    {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  NAS-Identifier (Attribute 32)
                </label>
                <input
                  type="text"
                  value={radius.nasIdentifier}
                  onChange={(e) => handleChange('nasIdentifier', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Socket Timeout (Seconds)
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={radius.timeoutSeconds}
                  onChange={(e) => handleChange('timeoutSeconds', parseInt(e.target.value) || 3)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Max Retries
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={radius.retryCount}
                  onChange={(e) => handleChange('retryCount', parseInt(e.target.value) || 3)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
              <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={radius.enabled}
                  onChange={(e) => handleChange('enabled', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span>Enable FreeRADIUS Service Routing as Primary AAA Master</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <SaveActionBanner
        isDirty={isDirty}
        onSave={handleSave}
        onCancel={() => { setRadius(originalRadius); setIsDirty(false); }}
        isSaving={isSaving}
      />
    </div>
  );
};
