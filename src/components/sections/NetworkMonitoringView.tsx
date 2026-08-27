import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { NetworkMonitoringSettings } from '../../types';
import {
  Activity,
  Bell,
  Cpu,
  AlertTriangle,
  Clock,
  Mail,
  Smartphone,
  Gauge
} from 'lucide-react';

export const NetworkMonitoringView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<NetworkMonitoringSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<NetworkMonitoringSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<NetworkMonitoringSettings>('/settings/monitoring');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof NetworkMonitoringSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/monitoring', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ NOC monitoring thresholds and alarm triggers saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading monitoring configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Network Telemetry & NOC Health Monitoring"
        description="Tune ICMP ping poll frequencies, packet loss trigger levels, CPU/memory saturation thresholds, and automated incident alarms."
        badge="NOC Engine"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Polling Cadence */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-blue-500" />
            ICMP & SNMP Polling Cadence
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Polling Interval (Seconds)
              </label>
              <input
                type="number"
                min={5}
                max={300}
                value={settings.pollingIntervalSeconds}
                onChange={(e) => handleChange('pollingIntervalSeconds', parseInt(e.target.value) || 30)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Ping Timeout (Milliseconds)
              </label>
              <input
                type="number"
                min={100}
                max={5000}
                value={settings.pingTimeoutMs}
                onChange={(e) => handleChange('pingTimeoutMs', parseInt(e.target.value) || 1000)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                High Latency Threshold (ms)
              </label>
              <input
                type="number"
                min={10}
                max={1000}
                value={settings.highLatencyThresholdMs}
                onChange={(e) => handleChange('highLatencyThresholdMs', parseInt(e.target.value) || 100)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Packet Loss Alarm (% Loss)
              </label>
              <input
                type="number"
                min={1}
                max={100}
                value={settings.packetLossThresholdPercent}
                onChange={(e) => handleChange('packetLossThresholdPercent', parseInt(e.target.value) || 20)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Hardware Saturation Alarms */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Cpu className="w-4 h-4 text-purple-500" />
            Hardware & Resource Saturation
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Router CPU Critical Threshold (%)
              </label>
              <input
                type="number"
                min={50}
                max={100}
                value={settings.cpuAlarmThresholdPercent}
                onChange={(e) => handleChange('cpuAlarmThresholdPercent', parseInt(e.target.value) || 85)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Router RAM Critical Threshold (%)
              </label>
              <input
                type="number"
                min={50}
                max={100}
                value={settings.memoryAlarmThresholdPercent}
                onChange={(e) => handleChange('memoryAlarmThresholdPercent', parseInt(e.target.value) || 90)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                NOC Incident Escalation Email
              </label>
              <input
                type="email"
                value={settings.alertEmail}
                onChange={(e) => handleChange('alertEmail', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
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
