import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { Warehouse } from '../../types';
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  User,
  Phone,
  CheckCircle2,
  Layers,
  X
} from 'lucide-react';

export const WarehouseView: React.FC = () => {
  const { showToast, branches } = useSettings();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Partial<Warehouse> | null>(null);

  useEffect(() => {
    loadWarehouses();
  }, []);

  const loadWarehouses = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<Warehouse[]>('/settings/warehouses');
      setWarehouses(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveWarehouse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingWarehouse?.warehouseCode || !editingWarehouse?.warehouseName) {
      showToast('Warehouse Code and Name are required', 'error');
      return;
    }

    try {
      if (editingWarehouse.id) {
        await apiFetch(`/settings/warehouses/${editingWarehouse.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingWarehouse)
        });
        showToast('✓ Warehouse updated.');
      } else {
        await apiFetch('/settings/warehouses', {
          method: 'POST',
          body: JSON.stringify(editingWarehouse)
        });
        showToast('✓ New Warehouse facility registered.');
      }
      setIsModalOpen(false);
      setEditingWarehouse(null);
      loadWarehouses();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteWarehouse = async (w: Warehouse) => {
    if (w.isPrimary) {
      showToast('Cannot delete the primary central warehouse.', 'error');
      return;
    }
    if (!window.confirm(`Delete warehouse "${w.warehouseName}"?`)) return;

    try {
      await apiFetch(`/settings/warehouses/${w.id}`, { method: 'DELETE' });
      showToast(`Warehouse "${w.warehouseName}" deleted.`);
      loadWarehouses();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Warehouses, Hub Depots & Fiber Stores"
        description="Manage regional warehouse locations, optical cable drum storage bins, hardware depot capacity, and branch linkages."
        badge="Multi-Depot Inventory"
        actions={
          <button
            onClick={() => {
              setEditingWarehouse({
                warehouseCode: `WH-0${warehouses.length + 1}`,
                warehouseName: '',
                location: '',
                managerName: '',
                phone: '',
                capacitySqFt: 1500,
                branchId: branches[0]?.id || 'branch_hq',
                isPrimary: false,
                status: 'active'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Warehouse</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {warehouses.map(w => (
          <div
            key={w.id}
            className={`bg-white dark:bg-slate-900 rounded-xl border p-5 shadow-xs flex flex-col justify-between ${
              w.isPrimary ? 'border-blue-300 dark:border-blue-800 ring-2 ring-blue-500/10' : 'border-slate-200 dark:border-slate-800'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-500" />
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{w.warehouseName}</h3>
                  </div>
                  <span className="text-xs font-mono text-slate-500 font-semibold">{w.warehouseCode}</span>
                </div>

                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    w.status === 'active'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {w.status}
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 mt-0.5" />
                  <span className="line-clamp-2">{w.location || 'Location unassigned'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>Manager: <strong className="text-slate-800 dark:text-slate-200">{w.managerName || 'Unassigned'}</strong></span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>{w.phone || 'N/A'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                  <span>Capacity: {w.capacitySqFt.toLocaleString()} sq ft</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                onClick={() => {
                  setEditingWarehouse(w);
                  setIsModalOpen(true);
                }}
                className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              {!w.isPrimary && (
                <button
                  onClick={() => handleDeleteWarehouse(w)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingWarehouse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingWarehouse.id ? `Edit Warehouse: ${editingWarehouse.warehouseName}` : 'Add Warehouse Facility'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveWarehouse} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Warehouse Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingWarehouse.warehouseCode || ''}
                    onChange={(e) => setEditingWarehouse({ ...editingWarehouse, warehouseCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Warehouse Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingWarehouse.warehouseName || ''}
                    onChange={(e) => setEditingWarehouse({ ...editingWarehouse, warehouseName: e.target.value })}
                    placeholder="e.g. Uttara Central Depot"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Physical Location</label>
                <input
                  type="text"
                  value={editingWarehouse.location || ''}
                  onChange={(e) => setEditingWarehouse({ ...editingWarehouse, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Depot Manager</label>
                  <input
                    type="text"
                    value={editingWarehouse.managerName || ''}
                    onChange={(e) => setEditingWarehouse({ ...editingWarehouse, managerName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Phone</label>
                  <input
                    type="text"
                    value={editingWarehouse.phone || ''}
                    onChange={(e) => setEditingWarehouse({ ...editingWarehouse, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingWarehouse.isPrimary || false}
                    onChange={(e) => setEditingWarehouse({ ...editingWarehouse, isPrimary: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Set as Central Primary Store</span>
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
                  Save Warehouse
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
