import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { AccountNode } from '../../types';
import {
  FolderTree,
  Plus,
  Edit2,
  Trash2,
  ChevronRight,
  ChevronDown,
  DollarSign,
  Layers,
  X
} from 'lucide-react';

export const ChartOfAccountsView: React.FC = () => {
  const { showToast } = useSettings();
  const [accounts, setAccounts] = useState<AccountNode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Partial<AccountNode> | null>(null);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<AccountNode[]>('/settings/chart-of-accounts');
      setAccounts(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAccount?.accountCode || !editingAccount?.accountName) {
      showToast('Account Code and Name are required', 'error');
      return;
    }

    try {
      if (editingAccount.id) {
        await apiFetch(`/settings/chart-of-accounts/${editingAccount.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingAccount)
        });
        showToast('✓ Ledger account updated.');
      } else {
        await apiFetch('/settings/chart-of-accounts', {
          method: 'POST',
          body: JSON.stringify(editingAccount)
        });
        showToast('✓ New General Ledger account created.');
      }
      setIsModalOpen(false);
      setEditingAccount(null);
      loadAccounts();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteAccount = async (acc: AccountNode) => {
    if (!window.confirm(`Delete account ${acc.accountCode} - ${acc.accountName}?`)) return;
    try {
      await apiFetch(`/settings/chart-of-accounts/${acc.id}`, { method: 'DELETE' });
      showToast(`Account ${acc.accountCode} removed.`);
      loadAccounts();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const getTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'Asset': return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300';
      case 'Liability': return 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300';
      case 'Equity': return 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300';
      case 'Revenue': return 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300';
      case 'Expense': return 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300';
      default: return 'bg-slate-100 dark:bg-slate-800 text-slate-700';
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Chart of Accounts (General Ledger Architecture)"
        description="Hierarchical Chart of Accounts for ISP and Enterprise double-entry financial bookkeeping, Assets, Liabilities, Equity, Revenue, and Operating Expenses."
        badge="General Ledger"
        actions={
          <button
            onClick={() => {
              setEditingAccount({
                accountCode: '',
                accountName: '',
                accountType: 'Asset',
                isGroup: false,
                currentBalance: 0,
                status: 'active'
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        }
      />

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Account Code</th>
                <th className="py-3 px-4">Account Name</th>
                <th className="py-3 px-4">Classification</th>
                <th className="py-3 px-4 text-right">Balance (৳)</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {accounts.map(acc => (
                <tr key={acc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                    {acc.accountCode}
                  </td>
                  <td className="py-3 px-4 font-medium flex items-center gap-2">
                    {acc.isGroup ? <FolderTree className="w-4 h-4 text-blue-500" /> : <div className="w-4" />}
                    <span className={acc.isGroup ? 'font-bold text-slate-900 dark:text-white' : ''}>
                      {acc.accountName}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getTypeBadgeColor(acc.accountType)}`}>
                      {acc.accountType}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 dark:text-white">
                    ৳{acc.currentBalance.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300">
                      {acc.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => {
                          setEditingAccount(acc);
                          setIsModalOpen(true);
                        }}
                        className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteAccount(acc)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && editingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingAccount.id ? `Edit Account: ${editingAccount.accountCode}` : 'Create General Ledger Account'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAccount} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Account Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingAccount.accountCode || ''}
                    onChange={(e) => setEditingAccount({ ...editingAccount, accountCode: e.target.value })}
                    placeholder="1005"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Account Classification <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editingAccount.accountType || 'Asset'}
                    onChange={(e) => setEditingAccount({ ...editingAccount, accountType: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="Asset">Asset (1000s)</option>
                    <option value="Liability">Liability (2000s)</option>
                    <option value="Equity">Equity (3000s)</option>
                    <option value="Revenue">Revenue (4000s)</option>
                    <option value="Expense">Expense (5000s)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Account Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editingAccount.accountName || ''}
                  onChange={(e) => setEditingAccount({ ...editingAccount, accountName: e.target.value })}
                  placeholder="e.g. Optical Fiber Cable Inventory"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingAccount.isGroup || false}
                    onChange={(e) => setEditingAccount({ ...editingAccount, isGroup: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Is Header/Group Account (Non-posting)</span>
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
                  Save Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
