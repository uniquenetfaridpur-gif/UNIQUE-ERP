import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { AuditLogEntry } from '../../types';
import {
  FileText,
  Search,
  Filter,
  Download,
  Shield,
  Eye,
  Calendar,
  User,
  Activity,
  Layers,
  X
} from 'lucide-react';

export const AuditLogsView: React.FC = () => {
  const { showToast } = useSettings();
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedModule, setSelectedModule] = useState('all');
  const [viewingLog, setViewingLog] = useState<AuditLogEntry | null>(null);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<AuditLogEntry[]>('/settings/audit-logs');
      setLogs(data);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportCsv = () => {
    const headers = 'ID,Timestamp,User,IP,Module,Action,Details\n';
    const rows = logs.map(l =>
      `"${l.id}","${l.timestamp}","${l.userName}","${l.ipAddress}","${l.module}","${l.action}","${l.details.replace(/"/g, '""')}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit_logs_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('✓ Audit logs exported to CSV.');
  };

  const filteredLogs = logs.filter(l => {
    const matchesSearch =
      l.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.ipAddress.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesModule = selectedModule === 'all' || l.module === selectedModule;
    return matchesSearch && matchesModule;
  });

  const getActionBadgeColor = (action: string) => {
    const act = action.toUpperCase();
    if (act.includes('CREATE') || act.includes('INSERT')) return 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300';
    if (act.includes('DELETE') || act.includes('PURGE')) return 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300';
    if (act.includes('UPDATE') || act.includes('MODIFY')) return 'bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300';
    if (act.includes('TEST') || act.includes('SYNC')) return 'bg-purple-100 dark:bg-purple-950/60 text-purple-800 dark:text-purple-300';
    return 'bg-slate-100 dark:bg-slate-800 text-slate-700';
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Immutable System Audit Trail & Forensics"
        description="Tamper-evident logs of all administrative configuration alterations, security credential changes, user permissions mutations, and network profile updates."
        badge="Security Forensics"
        actions={
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 rounded-lg transition-colors shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        }
      />

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search audit trail by user, IP address, action or description..."
            className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
          />
        </div>

        <select
          value={selectedModule}
          onChange={(e) => setSelectedModule(e.target.value)}
          className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-white"
        >
          <option value="all">All Subsystems</option>
          <option value="MikroTik">MikroTik</option>
          <option value="RADIUS">RADIUS</option>
          <option value="OLT">OLT</option>
          <option value="Company">Company</option>
          <option value="Users & Roles">Users & Roles</option>
          <option value="Security">Security</option>
          <option value="Finance">Finance</option>
          <option value="Inventory">Inventory</option>
        </select>
      </div>

      {/* Logs Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Subsystem</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Client IP</th>
                <th className="py-3 px-4 text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredLogs.map(l => (
                <tr key={l.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {new Date(l.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-500" />
                    <span>{l.userName}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {l.module}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getActionBadgeColor(l.action)}`}>
                      {l.action}
                    </span>
                  </td>
                  <td className="py-3 px-4 max-w-xs truncate text-slate-600 dark:text-slate-400" title={l.details}>
                    {l.details}
                  </td>
                  <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                    {l.ipAddress}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {l.diffJson && (
                      <button
                        onClick={() => setViewingLog(l)}
                        className="p-1 text-slate-400 hover:text-blue-600 rounded transition-colors"
                        title="View JSON Diff"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* JSON Diff Modal */}
      {viewingLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-500" />
                Audit Payload Diff: {viewingLog.action} ({viewingLog.module})
              </h3>
              <button onClick={() => setViewingLog(null)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="flex justify-between text-slate-500 border-b border-slate-100 dark:border-slate-800 pb-2">
                <span>By: <strong>{viewingLog.userName}</strong></span>
                <span>Time: <strong>{new Date(viewingLog.timestamp).toLocaleString()}</strong></span>
              </div>

              <pre className="p-4 bg-slate-950 text-emerald-400 rounded-lg font-mono text-[11px] overflow-x-auto max-h-72 border border-slate-800">
                {JSON.stringify(viewingLog.diffJson, null, 2)}
              </pre>
            </div>

            <div className="flex items-center justify-end px-5 py-3 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setViewingLog(null)}
                className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
