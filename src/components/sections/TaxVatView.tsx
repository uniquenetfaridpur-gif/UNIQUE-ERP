import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { TaxRule } from '../../types';
import {
  Percent,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  ShieldAlert,
  FileSpreadsheet,
  X
} from 'lucide-react';

export const TaxVatView: React.FC = () => {
  const { showToast } = useSettings();
  const [taxes, setTaxes] = useState<TaxRule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTax, setEditingTax] = useState<Partial<TaxRule> | null>(null);

  useEffect(() => {
    loadTaxes();
  }, []);

  const loadTaxes = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<TaxRule[]>('/settings/tax-vat');
      setTaxes(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveTax = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTax?.taxName || editingTax?.ratePercentage === undefined) {
      showToast('Tax name and rate are required', 'error');
      return;
    }

    try {
      if (editingTax.id) {
        await apiFetch(`/settings/tax-vat/${editingTax.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingTax)
        });
        showToast('✓ Tax rate rule updated.');
      } else {
        await apiFetch('/settings/tax-vat', {
          method: 'POST',
          body: JSON.stringify(editingTax)
        });
        showToast('✓ New Tax slab created.');
      }
      setIsModalOpen(false);
      setEditingTax(null);
      loadTaxes();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteTax = async (tax: TaxRule) => {
    if (!window.confirm(`Delete tax rule "${tax.taxName}"?`)) return;
    try {
      await apiFetch(`/settings/tax-vat/${tax.id}`, { method: 'DELETE' });
      showToast(`Tax rule "${tax.taxName}" removed.`);
      loadTaxes();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Statutory Tax, VAT & Withholding Rates"
        description="Establish statutory government VAT rates, corporate withholding tax exemptions, and product-level sales tax exemptions."
        badge="Tax Compliance"
        actions={
          <button
            onClick={() => {
              setEditingTax({
                taxName: '',
                ratePercentage: 5,
                taxCode: 'VAT-5',
                description: 'Standard ISP Value Added Tax',
                isDefault: false,
                status: 'active'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Tax Rule</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {taxes.map(tax => (
          <div
            key={tax.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="w-9 h-9 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center font-bold text-xs">
                      {tax.ratePercentage}%
                    </span>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tax.taxName}</h3>
                      <span className="text-xs font-mono text-slate-500">{tax.taxCode}</span>
                    </div>
                  </div>
                </div>

                {tax.isDefault && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300">
                    Default
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">
                {tax.description}
              </p>
            </div>

            <div className="flex items-center justify-end gap-1.5 pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <button
                onClick={() => {
                  setEditingTax(tax);
                  setIsModalOpen(true);
                }}
                className="p-1.5 text-slate-500 hover:text-blue-600 rounded transition-colors"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDeleteTax(tax)}
                className="p-1.5 text-slate-400 hover:text-rose-600 rounded transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingTax && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingTax.id ? `Edit Tax Rule: ${editingTax.taxName}` : 'Add New Tax Slab'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTax} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Tax Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingTax.taxName || ''}
                    onChange={(e) => setEditingTax({ ...editingTax, taxName: e.target.value })}
                    placeholder="e.g. Standard VAT (5%)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Rate (%) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={editingTax.ratePercentage || 0}
                    onChange={(e) => setEditingTax({ ...editingTax, ratePercentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tax Code / Account Link
                </label>
                <input
                  type="text"
                  value={editingTax.taxCode || ''}
                  onChange={(e) => setEditingTax({ ...editingTax, taxCode: e.target.value })}
                  placeholder="VAT-PAYABLE-5"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono uppercase"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingTax.description || ''}
                  onChange={(e) => setEditingTax({ ...editingTax, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingTax.isDefault || false}
                    onChange={(e) => setEditingTax({ ...editingTax, isDefault: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Set as Default VAT on Invoices</span>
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
                  Save Tax Rule
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
