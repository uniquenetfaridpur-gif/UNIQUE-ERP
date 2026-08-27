import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { SaveActionBanner } from '../common/SaveActionBanner';
import { apiFetch } from '../../lib/api';
import { CustomerPortalSettings } from '../../types';
import {
  Globe,
  Lock,
  Smartphone,
  ShieldCheck,
  Zap,
  CreditCard,
  Wifi,
  LifeBuoy
} from 'lucide-react';

export const CustomerPortalSettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [settings, setSettings] = useState<CustomerPortalSettings | null>(null);
  const [originalSettings, setOriginalSettings] = useState<CustomerPortalSettings | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const data = await apiFetch<CustomerPortalSettings>('/settings/customer-portal');
      setSettings(data);
      setOriginalSettings(data);
      setIsDirty(false);
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleChange = (field: keyof CustomerPortalSettings, value: any) => {
    if (!settings) return;
    const updated = { ...settings, [field]: value };
    setSettings(updated);
    setIsDirty(JSON.stringify(updated) !== JSON.stringify(originalSettings));
  };

  const handleSave = async () => {
    if (!settings) return;
    setIsSaving(true);
    try {
      await apiFetch('/settings/customer-portal', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      setOriginalSettings(settings);
      setIsDirty(false);
      showToast('✓ Customer self-care portal settings saved.');
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return <div className="p-8 text-center text-slate-500">Loading portal configuration...</div>;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Customer Self-Care Web & Mobile Portal"
        description="Empower broadband subscribers with self-service online payments, package upgrades, instant ONU Wi-Fi password management, and ticket dispatch."
        badge="Subscriber Self-Care"
        updatedAt={settings.updatedAt}
        updatedBy={settings.updatedBy}
        onSave={handleSave}
        onReset={() => { setSettings(originalSettings); setIsDirty(false); }}
        isSaving={isSaving}
        isDirty={isDirty}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Portal Access Controls */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Globe className="w-4 h-4 text-blue-500" />
            Portal Domain & Registration Policy
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Customer Portal Custom FQDN
              </label>
              <input
                type="text"
                value={settings.portalUrl}
                onChange={(e) => handleChange('portalUrl', e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg space-y-2 border border-slate-200 dark:border-slate-700">
              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Enable Customer Web Self-Care</span>
                <input
                  type="checkbox"
                  checked={settings.portalEnabled}
                  onChange={(e) => handleChange('portalEnabled', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="font-semibold text-slate-800 dark:text-slate-200">Allow Public Self-Registration</span>
                <input
                  type="checkbox"
                  checked={settings.allowSelfRegistration}
                  onChange={(e) => handleChange('allowSelfRegistration', e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Feature Switches */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Zap className="w-4 h-4 text-amber-500" />
            Subscriber Self-Care Capabilities
          </h3>

          <div className="space-y-2.5 text-xs">
            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5 text-emerald-500" />
                Allow Instant Online Invoice Payments (bKash/Cards)
              </span>
              <input
                type="checkbox"
                checked={settings.allowOnlinePayment}
                onChange={(e) => handleChange('allowOnlinePayment', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-blue-500" />
                Allow Plan Upgrade / Downgrade Requests
              </span>
              <input
                type="checkbox"
                checked={settings.allowPackageChange}
                onChange={(e) => handleChange('allowPackageChange', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <LifeBuoy className="w-3.5 h-3.5 text-purple-500" />
                Allow Ticket Creation & Live Chat with NOC
              </span>
              <input
                type="checkbox"
                checked={settings.allowTicketCreation}
                onChange={(e) => handleChange('allowTicketCreation', e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 cursor-pointer">
              <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5 text-rose-500" />
                Allow Direct Wi-Fi SSID & Password Changes (TR-069/OMCI)
              </span>
              <input
                type="checkbox"
                checked={settings.allowWifiPasswordChange}
                onChange={(e) => handleChange('allowWifiPasswordChange', e.target.checked)}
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
