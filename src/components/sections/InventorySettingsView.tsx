import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { InventorySettings } from '../../types';
import {
  Boxes,
  Barcode,
  AlertTriangle,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';

export const InventorySettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<InventorySettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<InventorySettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<InventorySettings>('/settings/inventory');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof InventorySettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/inventory', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ Inventory & warehouse valuation settings saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading inventory configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Inventory Engine, Valuation & Serial Tracking"
        description="Configure accounting stock valuation (FIFO/Weighted Average), ONU/Router MAC & serial tracking, barcode schemes, and automatic reorder thresholds."
        badge="Supply Chain & Hardware"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Valuation & Low Stock */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Boxes className="w-4 h-4 text-blue-500" />
            Accounting Valuation & Stock Alert Rules
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Valuation Algorithm
              </label>
              <select
                value={settings.valuationMethod}
                onChange={(e) => handleChange('valuationMethod', e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="FIFO">FIFO (First-In First-Out - Standard)</option>
                <option value="WeightedAverage">Weighted Average Costing</option>
                <option value="LIFO">LIFO (Last-In First-Out)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Unit of Measurement
              </label>
              <input
                type="text"
                value={settings.defaultUnitOfMeasure}
                onChange={(e) => handleChange('defaultUnitOfMeasure', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Low Stock Warning Level (Units)
              </label>
              <input
                type="number"
                min={1}
                value={settings.lowStockThresholdUnits}
                onChange={(e) => handleChange('lowStockThresholdUnits', parseInt(e.target.value) || 5)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Barcode Format
              </label>
              <select
                value={settings.barcodeFormat}
                onChange={(e) => handleChange('barcodeFormat', e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="Code128">Code 128 (Linear Standard)</option>
                <option value="QRCode">QR Code (2D High Density)</option>
                <option value="EAN13">EAN-13</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tracking Policies */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Barcode className="w-4 h-4 text-purple-500" />
            Serial & Optical Cable Tracking Policies
          </h3>

          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Mandatory Serial / MAC Number Tracking for ONUs & Routers
              </span>
              <input
                type="checkbox"
                checked={settings.trackSerialNumbers}
                onChange={(e) => handleChange('trackSerialNumbers', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Fiber Cable Drum Meter Tracking (Auto calculate consumption per meter)
              </span>
              <input
                type="checkbox"
                checked={settings.trackFiberDrumMeters}
                onChange={(e) => handleChange('trackFiberDrumMeters', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Auto-Generate Purchase Order Draft on Low Stock Alarm
              </span>
              <input
                type="checkbox"
                checked={settings.autoPurchaseOrders}
                onChange={(e) => handleChange('autoPurchaseOrders', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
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
