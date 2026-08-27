import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { LeaveTypeRule } from '../../types';
import {
  CalendarDays,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  Clock,
  Layers,
  X
} from 'lucide-react';

export const LeaveSettingsView: React.FC = () => {
  const { showToast } = useSettings();
  const [leaveTypes, setLeaveTypes] = useState<LeaveTypeRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLeave, setEditingLeave] = useState<Partial<LeaveTypeRule> | null>(null);

  useEffect(() => {
    loadLeaveTypes();
  }, []);

  const loadLeaveTypes = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<LeaveTypeRule[]>('/settings/leave-types');
      setLeaveTypes(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLeave?.name || editingLeave?.daysAllowedPerYear === undefined) {
      showToast('Leave name and allowed days are required', 'error');
      return;
    }

    try {
      if (editingLeave.id) {
        await apiFetch(`/settings/leave-types/${editingLeave.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingLeave)
        });
        showToast('✓ Leave quota policy updated.');
      } else {
        await apiFetch('/settings/leave-types', {
          method: 'POST',
          body: JSON.stringify(editingLeave)
        });
        showToast('✓ New Leave category created.');
      }
      setIsModalOpen(false);
      setEditingLeave(null);
      loadLeaveTypes();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteLeave = async (l: LeaveTypeRule) => {
    if (!window.confirm(`Delete leave category "${l.name}"?`)) return;
    try {
      await apiFetch(`/settings/leave-types/${l.id}`, { method: 'DELETE' });
      showToast(`Leave category "${l.name}" deleted.`);
      loadLeaveTypes();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Leave Entitlements & Annual Quota Policies"
        description="Establish statutory employee leave quotas (Casual, Sick, Annual Earned, Maternity), carry-forward rules, and encashment parameters."
        badge="Leave Management"
        actions={
          <button
            onClick={() => {
              setEditingLeave({
                name: '',
                daysAllowedPerYear: 10,
                isPaid: true,
                carryForwardMax: 0,
                requiresAttachment: false,
                status: 'active'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Leave Category</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {leaveTypes.map(l => (
          <div
            key={l.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 flex items-center justify-center font-bold text-sm">
                    {l.daysAllowedPerYear}d
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">{l.name}</h3>
                    <span className="text-[11px] text-slate-500 font-semibold">
                      {l.isPaid ? 'Fully Paid' : 'Unpaid Leave'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Carry-Forward Max:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{l.carryForwardMax} Days</span>
                </div>
                <div className="flex justify-between">
                  <span>Proof Attachment:</span>
                  <span className="text-slate-800 dark:text-slate-200 font-semibold">
                    {l.requiresAttachment ? 'Mandatory (Doctor slip)' : 'Optional'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                onClick={() => {
                  setEditingLeave(l);
                  setIsModalOpen(true);
                }}
                className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteLeave(l)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingLeave && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingLeave.id ? `Edit Leave: ${editingLeave.name}` : 'Add Leave Category'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveLeave} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Leave Category Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingLeave.name || ''}
                  onChange={(e) => setEditingLeave({ ...editingLeave, name: e.target.value })}
                  placeholder="e.g. Annual Earned Leave"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Allowed Days / Year <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={editingLeave.daysAllowedPerYear || 0}
                    onChange={(e) => setEditingLeave({ ...editingLeave, daysAllowedPerYear: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Max Carry Forward Days
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingLeave.carryForwardMax || 0}
                    onChange={(e) => setEditingLeave({ ...editingLeave, carryForwardMax: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingLeave.isPaid ?? true}
                    onChange={(e) => setEditingLeave({ ...editingLeave, isPaid: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Is Paid Leave (No salary deduction)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingLeave.requiresAttachment || false}
                    onChange={(e) => setEditingLeave({ ...editingLeave, requiresAttachment: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span>Mandatory Doctor Prescription / Supporting Doc</span>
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
                  Save Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
