import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { TicketSettings } from '../../types';
import {
  LifeBuoy,
  Clock,
  AlertTriangle,
  Plus,
  Trash2,
  CheckCircle2,
  Flame,
  ShieldAlert
} from 'lucide-react';

export const SupportTicketSettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<TicketSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<TicketSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [newCat, setNewCat] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<TicketSettings>('/settings/tickets');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof TicketSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSlaChange = (priority: 'critical' | 'high' | 'medium' | 'low', hours: number) => {
    if (!settings) return;
    const updated = {
      ...settings,
      slaResolutionHours: {
        ...settings.slaResolutionHours,
        [priority]: hours
      }
    };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleAddCategory = () => {
    if (!newCat.trim() || !settings) return;
    const updated = {
      ...settings,
      categories: [...settings.categories, newCat.trim()]
    };
    setSettings(updated);
    setIsDirty(true);
    setNewCat('');
  };

  const handleRemoveCategory = (index: number) => {
    if (!settings) return;
    const updated = {
      ...settings,
      categories: settings.categories.filter((_, i) => i !== index)
    };
    setSettings(updated);
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/tickets', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ Support ticket SLA & escalation rules saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading ticket configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Helpdesk, NOC Dispatch & SLA Escalation Rules"
        description="Configure fiber outage incident categories, SLA resolution commitments (Critical, High, Medium, Low), and automated engineer assignment."
        badge="NOC Helpdesk"
        updatedAt={settings.updatedAt}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SLA Matrix */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-rose-500" />
            SLA Maximum Resolution Thresholds (Hours)
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 bg-rose-50/50 dark:bg-rose-950/20 rounded-lg border border-rose-200 dark:border-rose-900/40">
              <label className="block font-bold text-rose-900 dark:text-rose-200 mb-1">
                Critical (Total Core Outage)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={settings.slaResolutionHours.critical}
                  onChange={(e) => handleSlaChange('critical', parseInt(e.target.value) || 2)}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-rose-900 dark:text-rose-100 font-bold"
                />
                <span className="text-rose-700 dark:text-rose-300 font-medium">Hours</span>
              </div>
            </div>

            <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-900/40">
              <label className="block font-bold text-amber-900 dark:text-amber-200 mb-1">
                High (PON Sub-Tree / Optical)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={settings.slaResolutionHours.high}
                  onChange={(e) => handleSlaChange('high', parseInt(e.target.value) || 4)}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-900 dark:text-amber-100 font-bold"
                />
                <span className="text-amber-700 dark:text-amber-300 font-medium">Hours</span>
              </div>
            </div>

            <div className="p-3 bg-blue-50/50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-900/40">
              <label className="block font-bold text-blue-900 dark:text-blue-200 mb-1">
                Medium (Slow Speed / Loss)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={settings.slaResolutionHours.medium}
                  onChange={(e) => handleSlaChange('medium', parseInt(e.target.value) || 12)}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-100 font-bold"
                />
                <span className="text-blue-700 dark:text-blue-300 font-medium">Hours</span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-700">
              <label className="block font-bold text-slate-800 dark:text-slate-200 mb-1">
                Low (General Inquiry / Billing)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={settings.slaResolutionHours.low}
                  onChange={(e) => handleSlaChange('low', parseInt(e.target.value) || 24)}
                  className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold"
                />
                <span className="text-slate-600 dark:text-slate-400 font-medium">Hours</span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <LifeBuoy className="w-4 h-4 text-blue-500" />
            Incident Classifications & Categories
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex flex-wrap gap-2">
              {settings.categories.map((cat, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold border border-slate-200 dark:border-slate-700"
                >
                  {cat}
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(idx)}
                    className="text-slate-400 hover:text-rose-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-3">
              <input
                type="text"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                placeholder="New issue category (e.g. Fiber Splice Repair)..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddCategory())}
              />
              <button
                type="button"
                onClick={handleAddCategory}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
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
