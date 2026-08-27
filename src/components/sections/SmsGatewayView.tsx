import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { SmsGateway } from '../../types';
import {
  MessageSquare,
  Play,
  Key,
  Shield,
  Eye,
  EyeOff,
  Edit2,
  CheckCircle2,
  XCircle,
  Smartphone,
  X
} from 'lucide-react';

export const SmsGatewayView: React.FC = () => {
  const { showToast } = useSettings();
  const [gateways, setGateways] = useState<SmsGateway[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingGateway, setEditingGateway] = useState<SmsGateway | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testPhone, setTestPhone] = useState('01700000000');
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    loadGateways();
  }, []);

  const loadGateways = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<SmsGateway[]>('/settings/sms-gateways');
      setGateways(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestSms = async (gatewayId: string) => {
    setTestingId(gatewayId);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/settings/sms-gateways/${gatewayId}/test`,
        {
          method: 'POST',
          body: JSON.stringify({ recipient: testPhone, message: 'Test SMS from ERP System Gateway verification.' })
        }
      );
      if (res.success) {
        showToast(`✓ SMS Gateway Handshake Succeeded: ${res.message}`);
      } else {
        showToast(`SMS Gateway Error: ${res.message}`, 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'Gateway unreachable', 'error');
    } finally {
      setTestingId(null);
    }
  };

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGateway) return;

    try {
      await apiFetch(`/settings/sms-gateways/${editingGateway.id}`, {
        method: 'PUT',
        body: JSON.stringify(editingGateway)
      });
      showToast(`✓ ${editingGateway.providerName} credentials updated.`);
      setEditingGateway(null);
      loadGateways();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="SMS Gateways & Brand Masking"
        description="Configure bulk SMS aggregators (Greenweb BD, Teletalk, Banglalink, Infobip, Twilio), alphanumeric sender ID mask approval, and API token keys."
        badge="Telephony SMS"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {gateways.map(gw => (
          <div
            key={gw.id}
            className={`bg-white dark:bg-slate-900 rounded-xl border p-5 shadow-xs flex flex-col justify-between ${
              gw.isPrimary ? 'border-blue-300 dark:border-blue-800 ring-2 ring-blue-500/10' : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xs">
                    SMS
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{gw.providerName}</h3>
                    <span className="text-[11px] font-mono text-slate-500">Sender: {gw.senderIdMask || 'None'}</span>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      gw.status === 'active'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {gw.status}
                  </span>
                  {gw.isPrimary && (
                    <span className="text-[9px] font-bold uppercase text-blue-600 dark:text-blue-400">
                      Primary
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Masking Type:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {gw.isMasking ? 'Alphanumeric Masking' : 'Non-masking (Numeric)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Balance:</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {gw.remainingCredits?.toLocaleString() || 'Unlimited'} SMS
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Rate / SMS:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">৳{gw.ratePerSms || 0.25}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                type="button"
                onClick={() => handleTestSms(gw.id)}
                disabled={testingId === gw.id || gw.status !== 'active'}
                className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border border-emerald-200 dark:border-emerald-800 transition-colors disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{testingId === gw.id ? 'Sending...' : 'Test Send'}</span>
              </button>

              <button
                onClick={() => {
                  setEditingGateway(gw);
                  setShowSecret(false);
                }}
                className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
              >
                <Edit2 className="w-3 h-3" />
                <span>Configure</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingGateway && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Configure {editingGateway.providerName}
              </h3>
              <button onClick={() => setEditingGateway(null)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGateway} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Provider Name</label>
                  <input
                    type="text"
                    value={editingGateway.providerName}
                    onChange={(e) => setEditingGateway({ ...editingGateway, providerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Approved Sender Mask ID</label>
                  <input
                    type="text"
                    value={editingGateway.senderIdMask || ''}
                    onChange={(e) => setEditingGateway({ ...editingGateway, senderIdMask: e.target.value })}
                    placeholder="e.g. SKYNET_BD"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">API Endpoint URL</label>
                  <input
                    type="text"
                    value={editingGateway.apiUrl || ''}
                    onChange={(e) => setEditingGateway({ ...editingGateway, apiUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">API Secret / Bearer Token</label>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      value={editingGateway.apiSecretEncrypted || ''}
                      onChange={(e) => setEditingGateway({ ...editingGateway, apiSecretEncrypted: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono pr-8"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
                    >
                      {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="col-span-2 flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white block">Primary Route</span>
                    <span className="text-[11px] text-slate-500">Dispatch all automated billing and OTP messages via this provider</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={editingGateway.isPrimary}
                    onChange={(e) => setEditingGateway({ ...editingGateway, isPrimary: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingGateway(null)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Save Gateway
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
