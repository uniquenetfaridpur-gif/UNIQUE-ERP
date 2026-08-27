import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { MikrotikServer } from '../../types';
import {
  Router,
  Plus,
  Play,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  Activity,
  Cpu,
  Shield,
  Layers,
  Clock,
  Lock,
  Eye,
  EyeOff,
  X
} from 'lucide-react';

export const MikrotikView: React.FC = () => {
  const { showToast, branches } = useSettings();
  const [routers, setRouters] = useState<MikrotikServer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRouter, setEditingRouter] = useState<Partial<MikrotikServer> | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    loadRouters();
  }, []);

  const loadRouters = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<MikrotikServer[]>('/settings/mikrotik');
      setRouters(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestConnection = async (routerId: string) => {
    setTestingId(routerId);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        pingMs: number;
        cpuLoad: number;
        activeSessions: number;
      }>(`/settings/mikrotik/${routerId}/test`, { method: 'POST' });

      if (res.success) {
        showToast(`✓ Connection Verified: Ping ${res.pingMs}ms, CPU Load ${res.cpuLoad}%, ${res.activeSessions} Active PPPoE Sessions`);
      } else {
        showToast(`Connection Test Failed: ${res.message}`, 'error');
      }
      await loadRouters();
    } catch (err: any) {
      showToast(err.message || 'MikroTik API socket failed to connect', 'error');
    } finally {
      setTestingId(null);
    }
  };

  const handleSaveRouter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRouter?.routerName || !editingRouter?.ipAddress || !editingRouter?.username) {
      showToast('Please fill in Router Name, IP, and Username', 'error');
      return;
    }

    try {
      if (editingRouter.id) {
        await apiFetch(`/settings/mikrotik/${editingRouter.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingRouter)
        });
        showToast('✓ MikroTik router configuration updated.');
      } else {
        await apiFetch('/settings/mikrotik', {
          method: 'POST',
          body: JSON.stringify(editingRouter)
        });
        showToast('✓ MikroTik router added to network inventory.');
      }
      setIsModalOpen(false);
      setEditingRouter(null);
      loadRouters();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRouter = async (router: MikrotikServer) => {
    if (!window.confirm(`Are you sure you want to remove router "${router.routerName}" (${router.ipAddress})?`)) return;
    try {
      await apiFetch(`/settings/mikrotik/${router.id}`, { method: 'DELETE' });
      showToast(`Router "${router.routerName}" removed.`);
      loadRouters();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="MikroTik RouterOS API Orchestration"
        description="Integrate edge and core MikroTik Cloud Core Routers (CCR/CRS/x86), automate PPPoE/Hotspot user queues, and query live CPU telemetry."
        badge="RouterOS v6 & v7 API"
        actions={
          <button
            onClick={() => {
              setEditingRouter({
                routerName: '',
                ipAddress: '',
                apiPort: 8728,
                username: 'erp_api_user',
                passwordEncrypted: '',
                apiVersion: 'RouterOS v7',
                sslTls: false,
                connectionTimeoutSeconds: 5,
                status: 'online',
                branchId: branches[0]?.id || 'branch_hq'
              });
              setShowPassword(false);
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add MikroTik Router</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {routers.map(r => (
          <div
            key={r.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Router className="w-4 h-4 text-blue-500" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{r.routerName}</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {r.ipAddress}:{r.apiPort}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    r.status === 'online'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {r.status}
                </span>
              </div>

              {/* Stats Card */}
              <div className="grid grid-cols-2 gap-2 my-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">CPU Load</span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-blue-500" />
                    {r.cpuLoadPercentage !== undefined ? `${r.cpuLoadPercentage}%` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Active Sessions</span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-purple-500" />
                    {r.activeSessions !== undefined ? `${r.activeSessions} PPPoE` : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>API Protocol:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{r.apiVersion} {r.sslTls ? '(TLS)' : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span>API Operator:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">@{r.username}</span>
                </div>
                <div className="flex justify-between">
                  <span>Latency:</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400 font-semibold">{r.lastPingMs || 2} ms</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                type="button"
                onClick={() => handleTestConnection(r.id)}
                disabled={testingId === r.id}
                className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-800 transition-colors"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{testingId === r.id ? 'Pinging API...' : 'Test Connection'}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingRouter(r);
                    setShowPassword(false);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteRouter(r)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && editingRouter && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingRouter.id ? `Edit Router: ${editingRouter.routerName}` : 'Add MikroTik Router'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRouter} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Router Identifier <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRouter.routerName || ''}
                    onChange={(e) => setEditingRouter({ ...editingRouter, routerName: e.target.value })}
                    placeholder="CCR1036-Core-01"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    IP Address / Hostname <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRouter.ipAddress || ''}
                    onChange={(e) => setEditingRouter({ ...editingRouter, ipAddress: e.target.value })}
                    placeholder="192.168.88.1"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    API Port <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={editingRouter.apiPort || 8728}
                    onChange={(e) => setEditingRouter({ ...editingRouter, apiPort: parseInt(e.target.value) || 8728 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">RouterOS API Version</label>
                  <select
                    value={editingRouter.apiVersion || 'RouterOS v7'}
                    onChange={(e) => setEditingRouter({ ...editingRouter, apiVersion: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="RouterOS v7">RouterOS v7.x (REST / API-SSL)</option>
                    <option value="RouterOS v6">RouterOS v6.x (Legacy API)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    API Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRouter.username || ''}
                    onChange={(e) => setEditingRouter({ ...editingRouter, username: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    API Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={editingRouter.passwordEncrypted || ''}
                      onChange={(e) => setEditingRouter({ ...editingRouter, passwordEncrypted: e.target.value })}
                      placeholder="••••••••••••"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono pr-8"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200"
                    >
                      {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingRouter.sslTls || false}
                    onChange={(e) => setEditingRouter({ ...editingRouter, sslTls: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Enable SSL/TLS Encryption (Port 8729)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Save MikroTik Router
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
