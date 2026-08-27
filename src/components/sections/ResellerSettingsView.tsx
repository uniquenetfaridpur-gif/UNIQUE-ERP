import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { ResellerSettings } from '../../types';
import {
  Users,
  Percent,
  DollarSign,
  Shield,
  FileText,
  Layers,
  Sparkles
} from 'lucide-react';

export const ResellerSettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<ResellerSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<ResellerSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<ResellerSettings>('/settings/resellers');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof ResellerSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/resellers', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ Bandwidth reseller & sub-operator policies saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading reseller configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Bandwidth Resellers & Local Cable Operator (LCO) Management"
        description="Govern sub-operator wholesale bandwidth pricing, commission margins, credit limit caps, and white-label invoice customization."
        badge="Reseller Multi-Tenancy"
        updatedAt={settings.updatedAt}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Commission & Credit Limits */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Percent className="w-4 h-4 text-emerald-500" />
            Wholesale Commission & Credit Horizon
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Reseller Commission (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={settings.defaultCommissionPercentage}
                onChange={(e) => handleChange('defaultCommissionPercentage', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Max Credit Overdraft Limit (৳)
              </label>
              <input
                type="number"
                value={settings.maxCreditLimit}
                onChange={(e) => handleChange('maxCreditLimit', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Credit Settlement Cycle (Days)
              </label>
              <input
                type="number"
                value={settings.settlementDays}
                onChange={(e) => handleChange('settlementDays', parseInt(e.target.value) || 30)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Multi-tenant Isolation */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Shield className="w-4 h-4 text-purple-500" />
            Sub-Operator Tenancy & Branding
          </h3>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Strict Subscriber Isolation (Resellers cannot view parent clients)
              </span>
              <input
                type="checkbox"
                checked={settings.isolateSubscribers}
                onChange={(e) => handleChange('isolateSubscribers', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Allow Reseller Custom Invoice Header / Co-branding
              </span>
              <input
                type="checkbox"
                checked={settings.allowCustomBranding}
                onChange={(e) => handleChange('allowCustomBranding', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Auto-Suspend Sub-Operator Lines on Overdraft Breach
              </span>
              <input
                type="checkbox"
                checked={settings.autoSuspendOnOverdraft}
                onChange={(e) => handleChange('autoSuspendOnOverdraft', e.target.checked)}
                className="w-4 h-4 text-rose-600 rounded"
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
