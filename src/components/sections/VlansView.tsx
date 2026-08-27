import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { Vlan } from '../../types';
import {
  Share2,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Shield,
  Router,
  Tag,
  X
} from 'lucide-react';

export const VlansView: React.FC = () => {
  const { showToast } = useSettings();
  const [vlans, setVlans] = useState<Vlan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVlan, setEditingVlan] = useState<Partial<Vlan> | null>(null);

  useEffect(() => {
    loadVlans();
  }, []);

  const loadVlans = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<Vlan[]>('/settings/vlans');
      setVlans(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveVlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVlan?.vlanId || !editingVlan?.vlanName) {
      showToast('VLAN ID (1-4094) and Name are required', 'error');
      return;
    }

    try {
      if (editingVlan.id) {
        await apiFetch(`/settings/vlans/${editingVlan.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingVlan)
        });
        showToast('✓ VLAN configuration updated.');
      } else {
        await apiFetch('/settings/vlans', {
          method: 'POST',
          body: JSON.stringify(editingVlan)
        });
        showToast('✓ New VLAN segment created.');
      }
      setIsModalOpen(false);
      setEditingVlan(null);
      loadVlans();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteVlan = async (vlan: Vlan) => {
    if (!window.confirm(`Delete VLAN ${vlan.vlanId} (${vlan.vlanName})?`)) return;
    try {
      await apiFetch(`/settings/vlans/${vlan.id}`, { method: 'DELETE' });
      showToast(`VLAN ${vlan.vlanId} deleted.`);
      loadVlans();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="VLAN Segmentation & Trunk Management"
        description="Manage IEEE 802.1Q virtual LAN tags, isolate customer broadcast domains, map OLT PON uplinks, and eliminate network conflicts."
        badge="Layer 2 Network Isolation"
        actions={
          <button
            onClick={() => {
              setEditingVlan({
                vlanId: (vlans.length > 0 ? Math.max(...vlans.map(v => v.vlanId)) + 10 : 100),
                vlanName: '',
                description: 'Customer Distribution VLAN',
                interfaceName: 'sfp-sfpplus1',
                tagged: true,
                status: 'active'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create VLAN</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vlans.map(vlan => (
          <div
            key={vlan.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center justify-center font-mono font-extrabold text-sm">
                    {vlan.vlanId}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{vlan.vlanName}</h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
                      Tag ID: {vlan.vlanId} {vlan.tagged ? '(Tagged)' : '(Untagged)'}
                    </span>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    vlan.status === 'active'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {vlan.status}
                </span>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">
                {vlan.description}
              </p>

              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Trunk Interface:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{vlan.interfaceName}</span>
                </div>
                <div className="flex justify-between">
                  <span>802.1Q Encapsulation:</span>
                  <span className="font-semibold text-blue-600 dark:text-blue-400">Enabled</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                onClick={() => {
                  setEditingVlan(vlan);
                  setIsModalOpen(true);
                }}
                className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteVlan(vlan)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingVlan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingVlan.id ? `Edit VLAN ${editingVlan.vlanId}` : 'Create VLAN Broadcast Segment'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveVlan} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    VLAN ID (1-4094) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={4094}
                    value={editingVlan.vlanId || 100}
                    onChange={(e) => setEditingVlan({ ...editingVlan, vlanId: parseInt(e.target.value) || 100 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    VLAN Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingVlan.vlanName || ''}
                    onChange={(e) => setEditingVlan({ ...editingVlan, vlanName: e.target.value })}
                    placeholder="VLAN-Residential-Core"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Router Trunk Interface
                </label>
                <input
                  type="text"
                  value={editingVlan.interfaceName || 'sfp-sfpplus1'}
                  onChange={(e) => setEditingVlan({ ...editingVlan, interfaceName: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={editingVlan.description || ''}
                  onChange={(e) => setEditingVlan({ ...editingVlan, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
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
                  Save VLAN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
