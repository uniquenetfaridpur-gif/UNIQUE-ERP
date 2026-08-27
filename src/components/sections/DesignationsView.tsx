import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { Designation } from '../../types';
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  Users,
  Award,
  Layers,
  X
} from 'lucide-react';

export const DesignationsView: React.FC = () => {
  const { showToast } = useSettings();
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDesig, setEditingDesig] = useState<Partial<Designation> | null>(null);

  useEffect(() => {
    loadDesignations();
  }, []);

  const loadDesignations = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<Designation[]>('/settings/designations');
      setDesignations(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveDesignation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDesig?.title || !editingDesig?.department) {
      showToast('Title and Department are required', 'error');
      return;
    }

    try {
      if (editingDesig.id) {
        await apiFetch(`/settings/designations/${editingDesig.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingDesig)
        });
        showToast('✓ Designation updated.');
      } else {
        await apiFetch('/settings/designations', {
          method: 'POST',
          body: JSON.stringify(editingDesig)
        });
        showToast('✓ New Designation created.');
      }
      setIsModalOpen(false);
      setEditingDesig(null);
      loadDesignations();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteDesignation = async (d: Designation) => {
    if (d.employeeCount > 0) {
      showToast(`Cannot delete designation assigned to ${d.employeeCount} active employees.`, 'error');
      return;
    }
    if (!window.confirm(`Delete designation "${d.title}"?`)) return;

    try {
      await apiFetch(`/settings/designations/${d.id}`, { method: 'DELETE' });
      showToast(`Designation "${d.title}" deleted.`);
      loadDesignations();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Job Designations & Corporate Hierarchy"
        description="Structure organizational job titles, department mappings, seniority levels, base salary bands, and headcount metrics."
        badge="Corporate Hierarchy"
        actions={
          <button
            onClick={() => {
              setEditingDesig({
                title: '',
                department: 'Network Operations Center (NOC)',
                level: 'Mid',
                minSalary: 25000,
                maxSalary: 45000,
                employeeCount: 0,
                status: 'active'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Designation</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {designations.map(d => (
          <div
            key={d.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-blue-500" />
                    {d.title}
                  </h3>
                  <span className="text-xs text-slate-500">{d.department}</span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                  {d.level}
                </span>
              </div>

              <div className="space-y-2 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between">
                  <span>Salary Band:</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    ৳{d.minSalary?.toLocaleString()} - ৳{d.maxSalary?.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span>Active Headcount:</span>
                  <span className="flex items-center gap-1 font-bold text-slate-900 dark:text-white">
                    <Users className="w-3.5 h-3.5 text-blue-500" />
                    {d.employeeCount} Staff
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                onClick={() => {
                  setEditingDesig(d);
                  setIsModalOpen(true);
                }}
                className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteDesignation(d)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingDesig && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingDesig.id ? `Edit Designation: ${editingDesig.title}` : 'Add Job Designation'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDesignation} className="p-5 space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Designation Title <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingDesig.title || ''}
                  onChange={(e) => setEditingDesig({ ...editingDesig, title: e.target.value })}
                  placeholder="e.g. Senior Network Operations Engineer"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Department <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editingDesig.department || 'NOC'}
                    onChange={(e) => setEditingDesig({ ...editingDesig, department: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Network Operations Center (NOC)">NOC / Engineering</option>
                    <option value="Fiber Optics & Field Operations">Fiber & Field Ops</option>
                    <option value="Billing & Accounts">Billing & Accounts</option>
                    <option value="Sales & Customer Acquisition">Sales & Acquisition</option>
                    <option value="Customer Support & Helpdesk">Helpdesk & Support</option>
                    <option value="Executive Management">Executive Management</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Seniority Level</label>
                  <select
                    value={editingDesig.level || 'Mid'}
                    onChange={(e) => setEditingDesig({ ...editingDesig, level: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Entry">Entry Level</option>
                    <option value="Junior">Junior</option>
                    <option value="Mid">Mid Level</option>
                    <option value="Senior">Senior</option>
                    <option value="Lead">Team Lead</option>
                    <option value="Manager">Manager</option>
                    <option value="Director">Director / C-Level</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Min Base Salary (৳)</label>
                  <input
                    type="number"
                    value={editingDesig.minSalary || 0}
                    onChange={(e) => setEditingDesig({ ...editingDesig, minSalary: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Max Base Salary (৳)</label>
                  <input
                    type="number"
                    value={editingDesig.maxSalary || 0}
                    onChange={(e) => setEditingDesig({ ...editingDesig, maxSalary: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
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
                  Save Designation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
