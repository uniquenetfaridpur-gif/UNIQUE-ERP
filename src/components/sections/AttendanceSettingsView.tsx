import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { AttendanceSettings } from '../../types';
import {
  Fingerprint,
  Clock,
  MapPin,
  ShieldCheck,
  Server,
  Zap,
  Activity
} from 'lucide-react';

export const AttendanceSettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<AttendanceSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<AttendanceSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [testingBiometric, setTestingBiometric] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<AttendanceSettings>('/settings/attendance');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof AttendanceSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleTestBiometric = async () => {
    setTestingBiometric(true);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>('/settings/attendance/test-biometric', {
        method: 'POST'
      });
      if (res.success) {
        showToast(`✓ Biometric Device Link: ${res.message}`);
      } else {
        showToast(res.message, 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Device unreachable', 'error');
    } finally {
      setTestingBiometric(false);
    }
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/attendance', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ Biometric attendance & punch parameters saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading attendance configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Biometric Machine, Geo-Fencing & Attendance Rules"
        description="Integrate ZKTeco / Hikvision biometric fingerprint & facial recognition attendance devices, punch grace thresholds, and mobile GPS check-in geo-fencing."
        badge="Biometric Access"
        updatedAt={settings.updatedAt}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Biometric Device Integration */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Fingerprint className="w-4 h-4 text-purple-500" />
              ZKTeco / Hikvision TCP Network Link
            </h3>
            <button
              type="button"
              onClick={handleTestBiometric}
              disabled={testingBiometric}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100 border border-purple-200 dark:border-purple-800"
            >
              <Activity className="w-3 h-3" />
              <span>{testingBiometric ? 'Pinging IP...' : 'Ping Device'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Biometric Device IP
              </label>
              <input
                type="text"
                value={settings.biometricDeviceIp}
                onChange={(e) => handleChange('biometricDeviceIp', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                TCP Port
              </label>
              <input
                type="number"
                value={settings.biometricDevicePort}
                onChange={(e) => handleChange('biometricDevicePort', parseInt(e.target.value) || 4370)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Device Communication Key
              </label>
              <input
                type="password"
                value={settings.biometricDeviceComKey}
                onChange={(e) => handleChange('biometricDeviceComKey', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Grace Periods & Geo-fence */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-blue-500" />
            Punch In Grace Limits & Field Mobile GPS
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Late Grace Period (Minutes)
              </label>
              <input
                type="number"
                value={settings.graceMinutesLate}
                onChange={(e) => handleChange('graceMinutesLate', parseInt(e.target.value) || 15)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Half-Day Mark If Late By (Mins)
              </label>
              <input
                type="number"
                value={settings.halfDayLateMinutes}
                onChange={(e) => handleChange('halfDayLateMinutes', parseInt(e.target.value) || 60)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Mobile Check-In Geo-fence Radius (Meters)
              </label>
              <input
                type="number"
                value={settings.geoFenceRadiusMeters}
                onChange={(e) => handleChange('geoFenceRadiusMeters', parseInt(e.target.value) || 100)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="col-span-2">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-800 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={settings.restrictBranchIp}
                  onChange={(e) => handleChange('restrictBranchIp', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span>Restrict Web Punch to Branch Static IP Only</span>
              </label>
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
