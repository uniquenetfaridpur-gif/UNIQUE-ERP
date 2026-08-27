import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { IspPackage } from '../../types';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Zap,
  ArrowDownCircle,
  ArrowUpCircle,
  Users,
  CheckCircle2,
  Sparkles,
  X
} from 'lucide-react';

export const IspPackagesView: React.FC = () => {
  const { showToast } = useSettings();
  const [packages, setPackages] = useState<IspPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<Partial<IspPackage> | null>(null);

  useEffect(() => {
    loadPackages();
  }, []);

  const loadPackages = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<IspPackage[]>('/settings/isp/packages');
      setPackages(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSavePackage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPkg?.packageName || !editingPkg?.price) {
      showToast('Package Name and Price are required', 'error');
      return;
    }

    // Calculate total with VAT
    const price = Number(editingPkg.price) || 0;
    const vat = Number(editingPkg.vatPercentage) || 0;
    const totalWithVat = Math.round(price + (price * vat / 100));

    const payload = {
      ...editingPkg,
      price,
      vatPercentage: vat,
      totalWithVat
    };

    try {
      if (editingPkg.id) {
        await apiFetch(`/settings/isp/packages/${editingPkg.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload)
        });
        showToast('✓ ISP Package updated.');
      } else {
        await apiFetch('/settings/isp/packages', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        showToast('✓ New ISP Package created.');
      }
      setIsModalOpen(false);
      setEditingPkg(null);
      loadPackages();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeletePackage = async (pkg: IspPackage) => {
    if (pkg.subscriberCount > 0) {
      showToast(`Cannot delete package with ${pkg.subscriberCount} active subscribers. Migrate them first.`, 'error');
      return;
    }
    if (!window.confirm(`Delete package "${pkg.packageName}"?`)) return;

    try {
      await apiFetch(`/settings/isp/packages/${pkg.id}`, { method: 'DELETE' });
      showToast(`Package "${pkg.packageName}" removed.`);
      loadPackages();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="ISP Tariffs & Bandwidth Packages"
        description="Define customer broadband plans, optical FTTH bandwidth limits, burst allocations, VAT calculations, and billing frequencies."
        badge="Tariff Catalog"
        actions={
          <button
            onClick={() => {
              setEditingPkg({
                packageName: '',
                packageCode: `PKG-${packages.length + 1}0M`,
                downloadSpeedMbps: 20,
                uploadSpeedMbps: 20,
                bandwidthAllocation: 'Unlimited (Fair Usage)',
                price: 800,
                currency: 'BDT',
                billingCycle: 'Monthly',
                installationFee: 500,
                activationFee: 0,
                vatPercentage: 5,
                burstEnabled: false,
                status: 'active',
                subscriberCount: 0
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Create Plan</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map(pkg => (
          <div
            key={pkg.id}
            className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />
                    {pkg.packageName}
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {pkg.packageCode} • {pkg.billingCycle}
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                    pkg.status === 'active'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {pkg.status}
                </span>
              </div>

              {/* Speed Badges */}
              <div className="grid grid-cols-2 gap-2 my-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <ArrowDownCircle className="w-4 h-4 text-emerald-500" />
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Download</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {pkg.downloadSpeedMbps} Mbps
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <ArrowUpCircle className="w-4 h-4 text-blue-500" />
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase font-bold">Upload</div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      {pkg.uploadSpeedMbps} Mbps
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Breakdown */}
              <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between items-baseline">
                  <span>Base Price:</span>
                  <span className="text-base font-extrabold text-slate-900 dark:text-white">
                    ৳{pkg.price.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>VAT ({pkg.vatPercentage}%):</span>
                  <span>৳{Math.round(pkg.price * (pkg.vatPercentage / 100))}</span>
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-blue-600 dark:text-blue-400 border-t border-dashed border-slate-200 dark:border-slate-700 pt-1">
                  <span>Total Payable:</span>
                  <span>৳{pkg.totalWithVat?.toLocaleString() || pkg.price}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 mt-4 text-xs">
              <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 font-medium">
                <Users className="w-3.5 h-3.5 text-blue-500" />
                <span>{pkg.subscriberCount} Subscribers</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    setEditingPkg(pkg);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                  title="Edit Package"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDeletePackage(pkg)}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                  title="Delete Package"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {isModalOpen && editingPkg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingPkg.id ? `Edit Package: ${editingPkg.packageName}` : 'Create New ISP Broadband Plan'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="p-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Plan Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPkg.packageName || ''}
                    onChange={(e) => setEditingPkg({ ...editingPkg, packageName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                    placeholder="e.g. Turbo Gigabit 50M"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Plan Code <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingPkg.packageCode || ''}
                    onChange={(e) => setEditingPkg({ ...editingPkg, packageCode: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Download Speed (Mbps) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingPkg.downloadSpeedMbps || 10}
                    onChange={(e) => setEditingPkg({ ...editingPkg, downloadSpeedMbps: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Upload Speed (Mbps) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={editingPkg.uploadSpeedMbps || 10}
                    onChange={(e) => setEditingPkg({ ...editingPkg, uploadSpeedMbps: parseInt(e.target.value) || 1 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Base Price (৳) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    required
                    value={editingPkg.price || 0}
                    onChange={(e) => setEditingPkg({ ...editingPkg, price: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">VAT (%)</label>
                  <input
                    type="number"
                    value={editingPkg.vatPercentage || 0}
                    onChange={(e) => setEditingPkg({ ...editingPkg, vatPercentage: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPkg.burstEnabled || false}
                    onChange={(e) => setEditingPkg({ ...editingPkg, burstEnabled: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <span className="font-semibold text-slate-700 dark:text-slate-300">Enable Burst Speed Acceleration</span>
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
                  Save Package
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
