import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { HrPayrollSettings } from '../../types';
import {
  Users2,
  Clock,
  Coins,
  Percent,
  Calendar,
  ShieldCheck,
  Zap
} from 'lucide-react';

export const HrPayrollView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<HrPayrollSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<HrPayrollSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<HrPayrollSettings>('/settings/hr-payroll');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof HrPayrollSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/hr-payroll', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ HR work policy & payroll rules saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading HR configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Human Capital & Compensation Governance"
        description="Establish company official operating hours, field technician overtime multipliers, salary disbursement schedules, and Provident Fund deductions."
        badge="Human Resources"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Working Hours & Shifts */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-blue-500" />
            Official Work Schedule & Shifts
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Work Days Per Week
              </label>
              <select
                value={settings.workingDaysPerWeek}
                onChange={(e) => handleChange('workingDaysPerWeek', parseInt(e.target.value) || 6)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value={5}>5 Days (Sunday - Thursday / Mon - Fri)</option>
                <option value={6}>6 Days (Saturday - Thursday - Standard)</option>
                <option value={7}>7 Days (24/7 Shift Roster)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Shift Start Time
              </label>
              <input
                type="time"
                value={settings.workStartTime}
                onChange={(e) => handleChange('workStartTime', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Shift End Time
              </label>
              <input
                type="time"
                value={settings.workEndTime}
                onChange={(e) => handleChange('workEndTime', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Overtime Hourly Multiplier
              </label>
              <input
                type="number"
                step="0.1"
                value={settings.overtimeMultiplier}
                onChange={(e) => handleChange('overtimeMultiplier', parseFloat(e.target.value) || 1.5)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-[10px] text-slate-400">1.5x regular hourly wage</span>
            </div>
          </div>
        </div>

        {/* Payroll & Deductions */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Coins className="w-4 h-4 text-emerald-500" />
            Payroll Disbursement & Fund Deductions
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Salary Disbursement Day
              </label>
              <input
                type="number"
                min={1}
                max={28}
                value={settings.salaryDisbursementDay}
                onChange={(e) => handleChange('salaryDisbursementDay', parseInt(e.target.value) || 5)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
              <span className="text-[10px] text-slate-400">e.g. 5th of each month</span>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Provident Fund Contribution (%)
              </label>
              <input
                type="number"
                step="0.5"
                value={settings.providentFundPercentage}
                onChange={(e) => handleChange('providentFundPercentage', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="col-span-2 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg space-y-2 border border-slate-200 dark:border-slate-700">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Automate Tax Withholding (TDS) on Monthly Payslip
                </span>
                <input
                  type="checkbox"
                  checked={settings.autoDeductTax}
                  onChange={(e) => handleChange('autoDeductTax', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  Allow Salary Advances & Auto Deduct from Next Payrun
                </span>
                <input
                  type="checkbox"
                  checked={settings.allowSalaryAdvance}
                  onChange={(e) => handleChange('allowSalaryAdvance', e.target.checked)}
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
