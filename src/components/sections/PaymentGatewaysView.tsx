import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { PaymentGateway } from '../../types';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Play,
  Key,
  Shield,
  Eye,
  EyeOff,
  Radio,
  ExternalLink,
  Edit2,
  X
} from 'lucide-react';

export const PaymentGatewaysView: React.FC = () => {
  const { showToast } = useSettings();
  const [gateways, setGateways] = useState<PaymentGateway[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingGateway, setEditingGateway] = useState<PaymentGateway | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [showSecret, setShowSecret] = useState(false);

  useEffect(() => {
    loadGateways();
  }, []);

  const loadGateways = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<PaymentGateway[]>('/settings/payment-gateways');
      setGateways(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestGateway = async (gatewayId: string) => {
    setTestingId(gatewayId);
    try {
      const res = await apiFetch<{ success: boolean; message: string }>(
        `/settings/payment-gateways/${gatewayId}/test`,
        { method: 'POST' }
      );
      if (res.success) {
        showToast(`✓ Gateway API Handshake Succeeded: ${res.message}`);
      } else {
        showToast(`Gateway Handshake Error: ${res.message}`, 'error');
      }
    } catch (err: any) {
      showToast(err.message || 'API endpoint unreachable', 'error');
    } finally {
      setTestingId(null);
    }
  };

  const handleSaveGateway = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingGateway) return;

    try {
      await apiFetch(`/settings/payment-gateways/${editingGateway.id}`, {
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
        title="Payment Gateways & Instant Checkout IPN"
        description="Integrate Bangladesh MFS gateways (bKash Tokenized, Nagad, Rocket, Upay) and global merchant processors (SSLCommerz, Stripe, Razorpay) with instant automated ledger clearance."
        badge="FinTech Integration"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {gateways.map(gw => (
          <div
            key={gw.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs text-blue-600 dark:text-blue-400">
                    {gw.providerName.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{gw.providerName}</h3>
                    <span className="text-[11px] font-mono text-slate-500">{gw.category}</span>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    gw.enabled
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {gw.enabled ? 'Enabled' : 'Disabled'}
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Operating Mode:</span>
                  <span
                    className={`font-semibold uppercase text-[10px] px-1.5 py-0.5 rounded ${
                      gw.isSandbox
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                        : 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300'
                    }`}
                  >
                    {gw.isSandbox ? 'Sandbox (Test)' : 'Production (Live)'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Merchant ID:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200 truncate max-w-[150px]">
                    {gw.merchantId || 'Not configured'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Fee Surcharge:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{gw.feePercentage}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Auto Reconciliation:</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    {gw.autoReconcile ? 'Active (IPN)' : 'Manual'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                type="button"
                onClick={() => handleTestGateway(gw.id)}
                disabled={testingId === gw.id || !gw.enabled}
                className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800 transition-colors disabled:opacity-50"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{testingId === gw.id ? 'Connecting...' : 'Test API'}</span>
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

      {/* Edit Gateway Modal */}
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
                <div className="col-span-2 flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white block">Gateway Status</span>
                    <span className="text-[11px] text-slate-500">Enable online customer checkouts for this provider</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={editingGateway.enabled}
                    onChange={(e) => setEditingGateway({ ...editingGateway, enabled: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Environment Mode</label>
                  <select
                    value={editingGateway.isSandbox ? 'sandbox' : 'live'}
                    onChange={(e) => setEditingGateway({ ...editingGateway, isSandbox: e.target.value === 'sandbox' })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="sandbox">Sandbox / Staging</option>
                    <option value="live">Live / Production</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Merchant Fee (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingGateway.feePercentage}
                    onChange={(e) => setEditingGateway({ ...editingGateway, feePercentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Merchant / Account ID</label>
                  <input
                    type="text"
                    value={editingGateway.merchantId || ''}
                    onChange={(e) => setEditingGateway({ ...editingGateway, merchantId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">API Key / Public Key</label>
                  <input
                    type="text"
                    value={editingGateway.apiKeyEncrypted || ''}
                    onChange={(e) => setEditingGateway({ ...editingGateway, apiKeyEncrypted: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">API Secret / Private Key</label>
                  <div className="relative">
                    <input
                      type={showSecret ? 'text' : 'password'}
                      value={editingGateway.secretKeyEncrypted || ''}
                      onChange={(e) => setEditingGateway({ ...editingGateway, secretKeyEncrypted: e.target.value })}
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

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Webhook / IPN Callback URL</label>
                  <input
                    type="text"
                    value={editingGateway.webhookUrl || ''}
                    onChange={(e) => setEditingGateway({ ...editingGateway, webhookUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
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
                  Save Gateway Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
