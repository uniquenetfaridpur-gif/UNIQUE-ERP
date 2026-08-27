import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { LeadPipelineSettings } from '../../types';
import {
  Users,
  Target,
  Layers,
  CheckCircle2,
  Plus,
  Trash2,
  MoveVertical
} from 'lucide-react';

export const LeadManagementView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<LeadPipelineSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<LeadPipelineSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [newStage, setNewStage] = useState('');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<LeadPipelineSettings>('/settings/lead-pipeline');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof LeadPipelineSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleAddStage = () => {
    if (!newStage.trim() || !settings) return;
    const updated = {
      ...settings,
      stages: [...settings.stages, newStage.trim()]
    };
    setSettings(updated);
    setIsDirty(true);
    setNewStage('');
  };

  const handleRemoveStage = (index: number) => {
    if (!settings) return;
    const updated = {
      ...settings,
      stages: settings.stages.filter((_, i) => i !== index)
    };
    setSettings(updated);
    setIsDirty(true);
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/lead-pipeline', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ Lead pipeline & prospect stages saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading lead configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="CRM Lead Pipeline & Sales Funnel Stages"
        description="Structure broadband prospect onboarding stages, optical feasibility checks, field surveyor auto-assignment, and conversion targets."
        badge="CRM Funnel"
        updatedAt={settings.updatedAt}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Stages */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Layers className="w-4 h-4 text-blue-500" />
            Active Pipeline Stages
          </h3>

          <div className="space-y-2 text-xs">
            {settings.stages.map((stage, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-200 dark:border-slate-700"
              >
                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <span className="w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-[10px] flex items-center justify-center font-mono font-bold">
                    {idx + 1}
                  </span>
                  <span>{stage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveStage(idx)}
                  className="text-slate-400 hover:text-rose-600 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
                placeholder="Enter new stage title..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddStage())}
              />
              <button
                type="button"
                onClick={handleAddStage}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </div>

        {/* Lead Assignment Automation */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Target className="w-4 h-4 text-emerald-500" />
            Lead Auto-Assignment & SLA
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Survey & Feasibility Timeout (Hours)
              </label>
              <input
                type="number"
                value={settings.surveyTimeoutHours}
                onChange={(e) => handleChange('surveyTimeoutHours', parseInt(e.target.value) || 24)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg space-y-2 border border-slate-200 dark:border-slate-700">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Auto-Assign Leads by Branch Territory
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoAssignLeads}
                  onChange={(e) => handleChange('autoAssignLeads', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Notify Field Officers via SMS on Lead Dispatch
                </span>
                <input
                  type="checkbox"
                  checked={settings.notifySalesOfficerSms}
                  onChange={(e) => handleChange('notifySalesOfficerSms', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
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
