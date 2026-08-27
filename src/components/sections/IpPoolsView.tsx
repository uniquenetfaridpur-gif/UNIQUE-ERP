import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { IpPool } from '../../types';
import {
  Layers,
  Plus,
  Edit2,
  Trash2,
  Globe,
  Server,
  Activity,
  CheckCircle2,
  X
} from 'lucide-react';

export const IpPoolsView: React.FC = () => {
  const { showToast } = useSettings();
  const [pools, setPools] = useState<IpPool[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPool, setEditingPool] = useState<Partial<IpPool> | null>(null);

  useEffect(() => {
    loadPools();
  }, []);

  const loadPools = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<IpPool[]>('/settings/ip-pools');
      setPools(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePool = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPool?.poolName || !editingPool?.startIp || !editingPool?.endIp) {
      showToast('Pool Name, Start IP, and End IP are required', 'error');
      return;
    }

    try {
      if (editingPool.id) {
        await apiFetch(`/settings/ip-pools/${editingPool.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingPool)
        });
        showToast('✓ IP Pool configuration updated.');
      } else {
        await apiFetch('/settings/ip-pools', {
          method: 'POST',
          body: JSON.stringify({
            ...editingPool,
            totalIps: 254,
            usedIps: 0,
            reservedIps: 4,
            status: 'active'
          })
        });
        showToast('✓ New IP Pool added.');
      }
      setIsModalOpen(false);
      setEditingPool(null);
      loadPools();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeletePool = async (pool: IpPool) => {
    if (pool.usedIps > 0) {
      showToast(`Cannot delete IP Pool with ${pool.usedIps} active leased IP addresses.`, 'error');
      return;
    }
    if (!window.confirm(`Delete IP Pool "${pool.poolName}"?`)) return;

    try {
      await apiFetch(`/settings/ip-pools/${pool.id}`, { method: 'DELETE' });
      showToast(`IP Pool "${pool.poolName}" removed.`);
      loadPools();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="IP Pools & Subnet Allocations"
        description="Govern IPv4 and IPv6 subnet ranges for PPPoE clients, static lease pools, carrier CGNAT gateways, and DNS resolvers."
        badge="IP Address Management (IPAM)"
        actions={
          <button
            onClick={() => {
              setEditingPool({
                poolName: '',
                startIp: '10.20.0.2',
                endIp: '10.20.0.254',
                gateway: '10.20.0.1',
                subnetMask: '255.255.255.0',
                dns1: '8.8.8.8',
                dns2: '1.1.1.1',
                status: 'active'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create IP Pool</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {pools.map(pool => {
          const usedPercent = Math.round((pool.usedIps / (pool.totalIps || 1)) * 100);
          const availableIps = pool.totalIps - pool.usedIps - pool.reservedIps;

          return (
            <div
              key={pool.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Layers className="w-4 h-4 text-blue-500" />
                      {pool.poolName}
                    </h3>
                    <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                      {pool.startIp} - {pool.endIp}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      pool.status === 'active'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {pool.status}
                  </span>
                </div>

                {/* Utilization Progress */}
                <div className="space-y-1.5 my-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span className="text-slate-600 dark:text-slate-400">IP Utilization:</span>
                    <span className={usedPercent > 85 ? 'text-rose-500' : 'text-slate-900 dark:text-white'}>
                      {usedPercent}% ({pool.usedIps} / {pool.totalIps})
                    </span>
                  </div>

                  <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                    <div
                      style={{ width: `${usedPercent}%` }}
                      className={`h-full ${usedPercent > 85 ? 'bg-rose-500' : 'bg-blue-600'}`}
                    />
                  </div>

                  <div className="flex justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                    <span>Available: <strong>{availableIps}</strong></span>
                    <span>Reserved: <strong>{pool.reservedIps}</strong></span>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3 font-mono">
                  <div className="flex justify-between">
                    <span className="font-sans">Gateway:</span>
                    <span className="text-slate-800 dark:text-slate-200">{pool.gateway}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans">Primary DNS:</span>
                    <span className="text-slate-800 dark:text-slate-200">{pool.dns1}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
                <button
                  onClick={() => {
                    setEditingPool(pool);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeletePool(pool)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      {isModalOpen && editingPool && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingPool.id ? `Edit IP Pool: ${editingPool.poolName}` : 'Add New IP Subnet Pool'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePool} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Pool Identifier <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingPool.poolName || ''}
                  onChange={(e) => setEditingPool({ ...editingPool, poolName: e.target.value })}
                  placeholder="e.g. PPPoE-Residential-Pool-01"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 font-mono">
                <div>
                  <label className="block font-semibold font-sans text-slate-700 dark:text-slate-300 mb-1">
                    Start IP <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPool.startIp || ''}
                    onChange={(e) => setEditingPool({ ...editingPool, startIp: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold font-sans text-slate-700 dark:text-slate-300 mb-1">
                    End IP <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPool.endIp || ''}
                    onChange={(e) => setEditingPool({ ...editingPool, endIp: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold font-sans text-slate-700 dark:text-slate-300 mb-1">Gateway</label>
                  <input
                    type="text"
                    value={editingPool.gateway || ''}
                    onChange={(e) => setEditingPool({ ...editingPool, gateway: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold font-sans text-slate-700 dark:text-slate-300 mb-1">Subnet Mask</label>
                  <input
                    type="text"
                    value={editingPool.subnetMask || '255.255.255.0'}
                    onChange={(e) => setEditingPool({ ...editingPool, subnetMask: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold font-sans text-slate-700 dark:text-slate-300 mb-1">Primary DNS</label>
                  <input
                    type="text"
                    value={editingPool.dns1 || '8.8.8.8'}
                    onChange={(e) => setEditingPool({ ...editingPool, dns1: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold font-sans text-slate-700 dark:text-slate-300 mb-1">Secondary DNS</label>
                  <input
                    type="text"
                    value={editingPool.dns2 || '1.1.1.1'}
                    onChange={(e) => setEditingPool({ ...editingPool, dns2: e.target.value })}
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
                  Save IP Pool
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
