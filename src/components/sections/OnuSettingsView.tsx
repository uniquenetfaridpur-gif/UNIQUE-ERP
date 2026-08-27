import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { OnuSettings } from '../../types';
import {
  Wifi,
  Activity,
  AlertTriangle,
  Radio,
  Thermometer,
  Gauge,
  BellRing
} from 'lucide-react';

export const OnuSettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<OnuSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<OnuSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<OnuSettings>('/settings/onu');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof OnuSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleAlarmToggle = (alarmKey: keyof OnuSettings['alarmRules']) => {
    if (!settings) return;
    const updated = {
      ...settings,
      alarmRules: {
        ...settings.alarmRules,
        [alarmKey]: !settings.alarmRules[alarmKey]
      }
    };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/onu', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ ONU optical diagnostics and alarm thresholds saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading ONU settings...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="ONU / ONT Optical Thresholds & Diagnostics"
        description="Configure optical RX/TX power thresholds, distance limits, temperature alarms, and Loss of Signal (LOS) telemetry rules."
        badge="Optical Signal Engine"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Optical Power Thresholds */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Gauge className="w-4 h-4 text-emerald-500" />
            Optical Power Safety Windows (dBm)
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Min Optical RX Power (dBm)
              </label>
              <input
                type="number"
                step="0.5"
                value={settings.rxPowerMinDbm}
                onChange={(e) => handleChange('rxPowerMinDbm', parseFloat(e.target.value) || -27)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-[10px] text-slate-400">Lower limit (e.g. -27.0 dBm)</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Max Optical RX Power (dBm)
              </label>
              <input
                type="number"
                step="0.5"
                value={settings.rxPowerMaxDbm}
                onChange={(e) => handleChange('rxPowerMaxDbm', parseFloat(e.target.value) || -8)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-[10px] text-slate-400">Upper limit (e.g. -8.0 dBm)</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Max Distance Threshold (KM)
              </label>
              <input
                type="number"
                value={settings.maxDistanceKm}
                onChange={(e) => handleChange('maxDistanceKm', parseInt(e.target.value) || 20)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Max Operating Temp (°C)
              </label>
              <input
                type="number"
                value={settings.tempMaxCelsius}
                onChange={(e) => handleChange('tempMaxCelsius', parseInt(e.target.value) || 70)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Alarm Rules */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <BellRing className="w-4 h-4 text-rose-500" />
            NOC Alarm Dispatch Rules
          </h3>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Loss of Signal (LOS) Fiber Cut Alert</span>
              <input
                type="checkbox"
                checked={settings.alarmRules.losAlarm}
                onChange={() => handleAlarmToggle('losAlarm')}
                className="w-4 h-4 text-rose-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Dying Gasp (Sudden Customer Power Failure)</span>
              <input
                type="checkbox"
                checked={settings.alarmRules.dyingGaspAlarm}
                onChange={() => handleAlarmToggle('dyingGaspAlarm')}
                className="w-4 h-4 text-amber-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Low Optical RX Power (&lt; -27 dBm) Alarm</span>
              <input
                type="checkbox"
                checked={settings.alarmRules.lowRxPowerAlarm}
                onChange={() => handleAlarmToggle('lowRxPowerAlarm')}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">High Internal Temperature (&gt; 70°C) Alert</span>
              <input
                type="checkbox"
                checked={settings.alarmRules.highTemperatureAlarm}
                onChange={() => handleAlarmToggle('highTemperatureAlarm')}
                className="w-4 h-4 text-purple-600 rounded"
              />
            </label>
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
