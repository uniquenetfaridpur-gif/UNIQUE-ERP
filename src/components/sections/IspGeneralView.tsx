import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { IspGeneralSettings } from '../../types';
import {
  Network,
  Zap,
  Calendar,
  DollarSign,
  PowerOff,
  RefreshCw,
  Award
} from 'lucide-react';

export const IspGeneralView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<IspGeneralSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<IspGeneralSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<IspGeneralSettings>('/settings/isp/general');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof IspGeneralSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/isp/general', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ ISP general configuration saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading ISP settings...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="ISP General Service & Policy Settings"
        description="Configure fundamental internet service parameters, regulatory license designations, automated suspension, and customer billing rules."
        badge="ISP Core Engine"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Service Designation */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Network className="w-4 h-4 text-blue-500" />
            Service Profile & Licensing
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ISP Brand / Service Title
              </label>
              <input
                type="text"
                value={settings.ispName}
                onChange={(e) => handleChange('ispName', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Primary Delivery Architecture
                </label>
                <select
                  value={settings.serviceType}
                  onChange={(e) => handleChange('serviceType', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                >
                  <option value="FTTH">FTTH (Fiber to the Home - GPON/EPON)</option>
                  <option value="Broadband">Metro Ethernet / Broadband</option>
                  <option value="Dedicated">Dedicated Lease Line (1:1)</option>
                  <option value="Wireless">Wireless P2P / Radio</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Regulatory License / BTRC No.
                </label>
                <input
                  type="text"
                  value={settings.licenseNumber}
                  onChange={(e) => handleChange('licenseNumber', e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  placeholder="BTRC/ISP/NATIONWIDE-2024"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Billing & Charges */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <DollarSign className="w-4 h-4 text-emerald-500" />
            Billing Cycle & Onboarding Fees
          </h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Default Billing Model
              </label>
              <select
                value={settings.billingCycle}
                onChange={(e) => handleChange('billingCycle', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="monthly_prepaid">Monthly Prepaid (Advance Billing)</option>
                <option value="monthly_postpaid">Monthly Postpaid</option>
                <option value="calendar_month">Calendar Month Fixed (1st - End)</option>
                <option value="daily">Daily Prorated</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Grace Period (Days After Due)
              </label>
              <input
                type="number"
                min={0}
                value={settings.gracePeriodDays}
                onChange={(e) => handleChange('gracePeriodDays', parseInt(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Standard Installation Fee (৳)
              </label>
              <input
                type="number"
                value={settings.installationCharge}
                onChange={(e) => handleChange('installationCharge', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Activation / Security Deposit (৳)
              </label>
              <input
                type="number"
                value={settings.connectionCharge}
                onChange={(e) => handleChange('connectionCharge', parseFloat(e.target.value) || 0)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Auto Suspension & Reactivation Engine */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <PowerOff className="w-4 h-4 text-rose-500" />
            Automated Suspension & Instant Reactivation Engine
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-rose-50/50 dark:bg-rose-950/20 rounded-xl border border-rose-200 dark:border-rose-900/60 space-y-3">
              <label className="flex items-center gap-2 font-bold text-rose-900 dark:text-rose-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoSuspendEnabled}
                  onChange={(e) => handleChange('autoSuspendEnabled', e.target.checked)}
                  className="w-4 h-4 text-rose-600 rounded"
                />
                <span>Enable Automated Non-Payment Line Suspension</span>
              </label>
              <p className="text-[11px] text-rose-700 dark:text-rose-400">
                MikroTik queue and RADIUS profile will be switched to "SUSPENDED" pool with payment reminder walled-garden page when invoice exceeds grace period.
              </p>

              <div>
                <label className="block font-semibold text-rose-900 dark:text-rose-200 mb-1">
                  Suspend Lines After:
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={1}
                    value={settings.autoSuspendDaysAfterDue}
                    onChange={(e) => handleChange('autoSuspendDaysAfterDue', parseInt(e.target.value) || 1)}
                    className="w-24 px-3 py-1.5 rounded-lg border border-rose-300 dark:border-rose-700 bg-white dark:bg-slate-900 text-rose-900 dark:text-rose-100 font-bold"
                  />
                  <span className="text-rose-800 dark:text-rose-300 font-medium">Days after bill due date</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-xl border border-emerald-200 dark:border-emerald-900/60 space-y-3">
              <label className="flex items-center gap-2 font-bold text-emerald-900 dark:text-emerald-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.autoReactivationEnabled}
                  onChange={(e) => handleChange('autoReactivationEnabled', e.target.checked)}
                  className="w-4 h-4 text-emerald-600 rounded"
                />
                <span>Enable Instant Reactivation on Payment</span>
              </label>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                When customer settles due bill via bKash, Nagad, Card, or Operator Receipt, the system immediately unblocks the MikroTik / RADIUS session in &lt;500ms without manual intervention.
              </p>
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
