import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { PosCashSettings } from '../../types';
import {
  Printer,
  DollarSign,
  Store,
  FileCheck,
  Receipt,
  Layers
} from 'lucide-react';

export const PosCashView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<PosCashSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<PosCashSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<PosCashSettings>('/settings/pos-cash');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof PosCashSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/pos-cash', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ POS counter & cash drawer parameters saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading POS configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="POS Counter & Cash Drawer Settings"
        description="Configure front-desk bill collection registers, POS thermal printer roll dimensions (80mm/58mm), and cash limit controls."
        badge="Frontdesk POS"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Cash Register Rules */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Store className="w-4 h-4 text-emerald-500" />
            Cash Register & Drawer Limits
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Register Name
              </label>
              <input
                type="text"
                value={settings.defaultRegisterName}
                onChange={(e) => handleChange('defaultRegisterName', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Opening Cash Float (৳)
              </label>
              <input
                type="number"
                value={settings.openingFloatAmount}
                onChange={(e) => handleChange('openingFloatAmount', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Max Petty Cash in Drawer (৳)
              </label>
              <input
                type="number"
                value={settings.maxDrawerCashLimit}
                onChange={(e) => handleChange('maxDrawerCashLimit', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Cash Difference Tolerance (৳)
              </label>
              <input
                type="number"
                value={settings.differenceToleranceAmount}
                onChange={(e) => handleChange('differenceToleranceAmount', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>
        </div>

        {/* Thermal Receipt Print Configuration */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Printer className="w-4 h-4 text-blue-500" />
            Thermal POS Slip Layout (ESC/POS)
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Thermal Roll Paper Width
              </label>
              <select
                value={settings.receiptPaperWidth}
                onChange={(e) => handleChange('receiptPaperWidth', e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="80mm">80mm (Standard Desktop POS)</option>
                <option value="58mm">58mm (Compact / Handheld Bluetooth)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Auto Print on Collection
              </label>
              <label className="flex items-center gap-2 mt-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.autoPrintReceipt}
                  onChange={(e) => handleChange('autoPrintReceipt', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
                <span>Instant Print</span>
              </label>
            </div>

            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Thermal Receipt Footer Message
              </label>
              <textarea
                rows={2}
                value={settings.receiptFooterText}
                onChange={(e) => handleChange('receiptFooterText', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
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
