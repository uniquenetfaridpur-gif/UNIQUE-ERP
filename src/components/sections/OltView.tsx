import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { OltDevice } from '../../types';
import {
  Radio,
  Plus,
  Play,
  Edit2,
  Trash2,
  CheckCircle2,
  Layers,
  MapPin,
  Activity,
  Wifi,
  X
} from 'lucide-react';

export const OltView: React.FC = () => {
  const { showToast } = useSettings();
  const [olts, setOlts] = useState<OltDevice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOlt, setEditingOlt] = useState<Partial<OltDevice> | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);

  useEffect(() => {
    loadOlts();
  }, []);

  const loadOlts = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<OltDevice[]>('/settings/olt');
      setOlts(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestOlt = async (oltId: string) => {
    setTestingId(oltId);
    try {
      const res = await apiFetch<{
        success: boolean;
        message: string;
        activePonPorts: number;
        onlineOnus: number;
        snmpLatencyMs: number;
      }>(`/settings/olt/${oltId}/test`, { method: 'POST' });

      if (res.success) {
        showToast(`✓ SNMP Telemetry OK: ${res.activePonPorts} PON Ports active, ${res.onlineOnus} ONUs Online (${res.snmpLatencyMs}ms)`);
      } else {
        showToast(`OLT SNMP query failed: ${res.message}`, 'error');
      }
      loadOlts();
    } catch (err: any) {
      showToast(err.message || 'SNMP query error', 'error');
    } finally {
      setTestingId(null);
    }
  };

  const handleSaveOlt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOlt?.oltName || !editingOlt?.ipAddress) {
      showToast('OLT Name and IP are required', 'error');
      return;
    }

    try {
      if (editingOlt.id) {
        await apiFetch(`/settings/olt/${editingOlt.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingOlt)
        });
        showToast('✓ OLT device updated.');
      } else {
        await apiFetch('/settings/olt', {
          method: 'POST',
          body: JSON.stringify(editingOlt)
        });
        showToast('✓ New OLT added.');
      }
      setIsModalOpen(false);
      setEditingOlt(null);
      loadOlts();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteOlt = async (olt: OltDevice) => {
    if (!window.confirm(`Delete OLT device "${olt.oltName}" (${olt.ipAddress})?`)) return;
    try {
      await apiFetch(`/settings/olt/${olt.id}`, { method: 'DELETE' });
      showToast(`OLT "${olt.oltName}" deleted.`);
      loadOlts();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Optical Line Terminals (OLT) & PON Management"
        description="Monitor chassis-based and pizza-box GPON/EPON OLT devices, manage PON port allocations, and query optical optical signal diagnostics."
        badge="FTTH Optical Core"
        actions={
          <button
            onClick={() => {
              setEditingOlt({
                oltName: '',
                vendor: 'VSOL',
                model: 'V1600G1-B GPON',
                ipAddress: '',
                snmpVersion: 'v2c',
                snmpCommunity: 'public',
                snmpPort: 161,
                username: 'admin',
                passwordEncrypted: '',
                location: 'Core NOC Rack B4',
                ponPortsCount: 8,
                activeOnuCount: 0,
                description: 'GPON Distribution Chassis',
                status: 'online'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add OLT Device</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {olts.map(olt => (
          <div
            key={olt.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-purple-500" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{olt.oltName}</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {olt.vendor} • {olt.model}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    olt.status === 'online'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                  }`}
                >
                  {olt.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 my-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">PON Ports</span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5 text-blue-500" />
                    {olt.ponPortsCount} Ports
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Online ONUs</span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <Wifi className="w-3.5 h-3.5 text-emerald-500" />
                    {olt.activeOnuCount} Active
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>IP Address:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{olt.ipAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span>SNMP Community:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{olt.snmpCommunity} (v{olt.snmpVersion})</span>
                </div>
                <div className="flex items-center gap-1 text-[11px] text-slate-400 pt-1">
                  <MapPin className="w-3 h-3 flex-shrink-0" />
                  <span className="truncate">{olt.location || 'Location unassigned'}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                type="button"
                onClick={() => handleTestOlt(olt.id)}
                disabled={testingId === olt.id}
                className="flex items-center gap-1 px-3 py-1 text-xs font-semibold rounded-lg bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/50 border border-purple-200 dark:border-purple-800 transition-colors"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{testingId === olt.id ? 'Querying SNMP...' : 'SNMP Telemetry'}</span>
              </button>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingOlt(olt);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeleteOlt(olt)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && editingOlt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingOlt.id ? `Edit OLT: ${editingOlt.oltName}` : 'Add New OLT Device'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveOlt} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    OLT Device Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingOlt.oltName || ''}
                    onChange={(e) => setEditingOlt({ ...editingOlt, oltName: e.target.value })}
                    placeholder="OLT-Gulshan-GPON-01"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Manufacturer</label>
                  <select
                    value={editingOlt.vendor || 'VSOL'}
                    onChange={(e) => setEditingOlt({ ...editingOlt, vendor: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="VSOL">V-SOL (EPON / GPON)</option>
                    <option value="Huawei">Huawei SmartAX (MA5608T / MA5800)</option>
                    <option value="ZTE">ZTE (C300 / C320)</option>
                    <option value="Fiberhome">Fiberhome (AN5516)</option>
                    <option value="BDCOM">BDCOM GPON</option>
                    <option value="Generic SNMP">Generic SNMP OLT</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Model / Chassis</label>
                  <input
                    type="text"
                    value={editingOlt.model || ''}
                    onChange={(e) => setEditingOlt({ ...editingOlt, model: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Management IP <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingOlt.ipAddress || ''}
                    onChange={(e) => setEditingOlt({ ...editingOlt, ipAddress: e.target.value })}
                    placeholder="192.168.10.2"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">SNMP Community</label>
                  <input
                    type="text"
                    value={editingOlt.snmpCommunity || 'public'}
                    onChange={(e) => setEditingOlt({ ...editingOlt, snmpCommunity: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">PON Ports Total</label>
                  <input
                    type="number"
                    min={1}
                    max={64}
                    value={editingOlt.ponPortsCount || 8}
                    onChange={(e) => setEditingOlt({ ...editingOlt, ponPortsCount: parseInt(e.target.value) || 8 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Installation Location / Rack</label>
                  <input
                    type="text"
                    value={editingOlt.location || ''}
                    onChange={(e) => setEditingOlt({ ...editingOlt, location: e.target.value })}
                    placeholder="e.g. NOC Main Server Room, Rack 3, Unit 12"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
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
                  Save OLT Device
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
