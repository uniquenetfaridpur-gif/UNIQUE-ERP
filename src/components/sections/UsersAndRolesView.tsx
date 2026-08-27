import React, { useState, useEffect } from 'react';
import { useSettings } from '../../context/SettingsContext';
import { SectionHeader } from '../common/SectionHeader';
import { apiFetch } from '../../lib/api';
import { User, Role, Branch } from '../../types';
import {
  Users,
  ShieldCheck,
  Plus,
  Search,
  Filter,
  MoreVertical,
  Edit2,
  Trash2,
  KeyRound,
  CheckCircle2,
  XCircle,
  Shield,
  Building,
  Check,
  Lock,
  X
} from 'lucide-react';

const MODULES_LIST = [
  { key: 'company', label: 'Company & Branding' },
  { key: 'users', label: 'Users & Operator Accounts' },
  { key: 'roles', label: 'Roles & RBAC Matrix' },
  { key: 'security', label: 'Security & 2FA Policies' },
  { key: 'branches', label: 'Branch Management' },
  { key: 'isp', label: 'ISP Configuration & Packages' },
  { key: 'mikrotik', label: 'MikroTik RouterOS' },
  { key: 'radius', label: 'RADIUS AAA Server' },
  { key: 'olt', label: 'OLT Devices & PON' },
  { key: 'onu', label: 'ONU / ONT Diagnostics' },
  { key: 'ip_pools', label: 'IP Pools & Subnets' },
  { key: 'vlan', label: 'VLAN Network Rules' },
  { key: 'bandwidth', label: 'Bandwidth & QoS Profiles' },
  { key: 'finance', label: 'Finance, Tax & VAT' },
  { key: 'billing', label: 'Invoice, Receipts & Billing' },
  { key: 'inventory', label: 'Inventory & Warehousing' },
  { key: 'hr', label: 'HR, Staff & Payroll' },
  { key: 'notifications', label: 'Notification Matrix' },
  { key: 'sms_gateway', label: 'SMS Gateway Config' },
  { key: 'email_smtp', label: 'Email / SMTP Config' },
  { key: 'telegram', label: 'Telegram NOC Alerts' },
  { key: 'automation', label: 'Automation Rules Engine' },
  { key: 'audit_logs', label: 'Audit Trail Logs' },
  { key: 'backup', label: 'Backup & Restore Center' },
  { key: 'system', label: 'System Maintenance & Cache' }
];

const PERMISSIONS_LIST = ['view', 'create', 'edit', 'delete', 'approve', 'export', 'import', 'manage', 'settings'];

export const UsersAndRolesView: React.FC = () => {
  const { showToast, branches } = useSettings();
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // User search/filter
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');

  // User Modal State
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
  const [userPassword, setUserPassword] = useState('');

  // Role Modal State
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Partial<Role> | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [u, r] = await Promise.all([
        apiFetch<User[]>('/settings/users'),
        apiFetch<Role[]>('/settings/roles')
      ]);
      setUsers(u);
      setRoles(r);
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // User Handlers
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser?.username || !editingUser?.email || !editingUser?.roleId) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      if (editingUser.id) {
        // Edit existing
        await apiFetch(`/settings/users/${editingUser.id}`, {
          method: 'PUT',
          body: JSON.stringify({ ...editingUser, password: userPassword || undefined })
        });
        showToast('✓ User account updated.');
      } else {
        // Create new
        await apiFetch('/settings/users', {
          method: 'POST',
          body: JSON.stringify({ ...editingUser, password: userPassword })
        });
        showToast('✓ User created successfully.');
      }
      setIsUserModalOpen(false);
      setEditingUser(null);
      setUserPassword('');
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteUser = async (user: User) => {
    if (!window.confirm(`Are you sure you want to permanently delete user @${user.username}?`)) return;
    try {
      await apiFetch(`/settings/users/${user.id}`, { method: 'DELETE' });
      showToast(`User @${user.username} deleted.`);
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleUserStatus = async (user: User) => {
    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    try {
      await apiFetch(`/settings/users/${user.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus })
      });
      showToast(`User status set to ${newStatus}.`);
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  // Role Handlers
  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRole?.name) {
      showToast('Role name is required', 'error');
      return;
    }

    try {
      if (editingRole.id) {
        await apiFetch(`/settings/roles/${editingRole.id}`, {
          method: 'PUT',
          body: JSON.stringify(editingRole)
        });
        showToast('✓ Role permissions updated.');
      } else {
        await apiFetch('/settings/roles', {
          method: 'POST',
          body: JSON.stringify(editingRole)
        });
        showToast('✓ Custom role created.');
      }
      setIsRoleModalOpen(false);
      setEditingRole(null);
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRole = async (role: Role) => {
    if (role.isSystem) {
      showToast('System predefined roles cannot be deleted.', 'error');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete role "${role.name}"?`)) return;
    try {
      await apiFetch(`/settings/roles/${role.id}`, { method: 'DELETE' });
      showToast(`Role "${role.name}" deleted.`);
      loadData();
    } catch (err: any) {
      showToast(err.message, 'error');
    }
  };

  const togglePermission = (moduleKey: string, perm: string) => {
    if (!editingRole) return;
    const currentPerms = { ...(editingRole.permissions || {}) };
    const modulePerms = currentPerms[moduleKey] || [];

    if (modulePerms.includes(perm)) {
      currentPerms[moduleKey] = modulePerms.filter(p => p !== perm);
    } else {
      currentPerms[moduleKey] = [...modulePerms, perm];
    }
    setEditingRole({ ...editingRole, permissions: currentPerms });
  };

  const toggleAllForModule = (moduleKey: string) => {
    if (!editingRole) return;
    const currentPerms = { ...(editingRole.permissions || {}) };
    const current = currentPerms[moduleKey] || [];
    if (current.length === PERMISSIONS_LIST.length) {
      currentPerms[moduleKey] = [];
    } else {
      currentPerms[moduleKey] = [...PERMISSIONS_LIST];
    }
    setEditingRole({ ...editingRole, permissions: currentPerms });
  };

  // Filtered Users
  const filteredUsers = users.filter(u => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.username.toLowerCase().includes(userSearch.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.roleId === roleFilter;
    const matchesBranch = branchFilter === 'all' || u.branchId === branchFilter;
    return matchesSearch && matchesRole && matchesBranch;
  });

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Users & Role-Based Access Control (RBAC)"
        description="Govern enterprise operator accounts, designate branch scopes, and enforce granular module authorization matrices."
        badge="Security & Governance"
      />

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-px">
        <button
          onClick={() => setActiveTab('users')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'users'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Operator Accounts ({users.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('roles')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'roles'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Role Permissions Matrix ({roles.length})</span>
        </button>
      </div>

      {/* TAB 1: USERS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Filter Bar & Action */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="flex flex-1 items-center gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, username, email..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="all">All Roles</option>
                {roles.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>

              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-700 dark:text-slate-300 focus:outline-none"
              >
                <option value="all">All Branches</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.branchName}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setEditingUser({
                  username: '',
                  fullName: '',
                  email: '',
                  mobile: '',
                  designation: 'Support Engineer',
                  department: 'Technical Operations',
                  roleId: roles[0]?.id || 'role_super_admin',
                  branchId: branches[0]?.id || 'branch_hq',
                  status: 'active',
                  twoFactorEnabled: false
                });
                setUserPassword('');
                setIsUserModalOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>New Operator</span>
            </button>
          </div>

          {/* Users Table */}
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800 uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="py-3 px-4">Operator</th>
                    <th className="py-3 px-4">Role & Scope</th>
                    <th className="py-3 px-4">Branch</th>
                    <th className="py-3 px-4">2FA Protection</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Last Login</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredUsers.map(user => {
                    const role = roles.find(r => r.id === user.roleId);
                    const branch = branches.find(b => b.id === user.branchId);

                    return (
                      <tr key={user.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                              alt=""
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                            />
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-white">{user.fullName}</div>
                              <div className="text-[11px] text-slate-400 font-mono">@{user.username} • {user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                            <Shield className="w-3 h-3" />
                            {role?.name || user.roleId}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="text-slate-700 dark:text-slate-300 font-medium">
                            {branch?.branchName || 'Global'}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {user.twoFactorEnabled ? (
                            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Enforced
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">Disabled</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleToggleUserStatus(user)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider transition-colors ${
                              user.status === 'active'
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'
                            }`}
                          >
                            {user.status}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                          {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => {
                                setEditingUser(user);
                                setUserPassword('');
                                setIsUserModalOpen(true);
                              }}
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                              title="Edit User"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteUser(user)}
                              className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors"
                              title="Delete User"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ROLES & RBAC MATRIX */}
      {activeTab === 'roles' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">Configured Roles</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                System and custom roles with associated permission scopes.
              </p>
            </div>
            <button
              onClick={() => {
                const defaultPerms: Record<string, string[]> = {};
                MODULES_LIST.forEach(m => { defaultPerms[m.key] = ['view']; });
                setEditingRole({
                  name: '',
                  description: '',
                  isSystem: false,
                  permissions: defaultPerms
                });
                setIsRoleModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>New Role</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {roles.map(role => {
              const modulesCount = Object.keys(role.permissions || {}).length;
              let totalPermsCount = 0;
              Object.values(role.permissions || {}).forEach((arr: any) => {
                if (Array.isArray(arr)) {
                  totalPermsCount += arr.length;
                }
              });

              return (
                <div
                  key={role.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        <Shield className="w-4 h-4 text-blue-500" />
                        {role.name}
                      </h4>
                      {role.isSystem ? (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          System Role
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300">
                          Custom Role
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                      {role.description}
                    </p>

                    <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800 text-xs space-y-1.5 mb-4">
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Accessible Modules:</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{modulesCount} Modules</span>
                      </div>
                      <div className="flex justify-between text-slate-600 dark:text-slate-400">
                        <span>Granular Permissions:</span>
                        <span className="font-semibold text-blue-600 dark:text-blue-400">{totalPermsCount} Allowed</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => {
                        setEditingRole(role);
                        setIsRoleModalOpen(true);
                      }}
                      className="px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded transition-colors"
                    >
                      Configure Matrix
                    </button>
                    {!role.isSystem && (
                      <button
                        onClick={() => handleDeleteRole(role)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded"
                        title="Delete Role"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* USER CREATE / EDIT MODAL */}
      {isUserModalOpen && editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {editingUser.id ? `Edit Operator: @${editingUser.username}` : 'Add New Operator Account'}
              </h3>
              <button onClick={() => setIsUserModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="p-5 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Username <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    disabled={!!editingUser.id}
                    value={editingUser.username || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, username: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingUser.fullName || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={editingUser.email || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Mobile</label>
                  <input
                    type="text"
                    value={editingUser.mobile || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, mobile: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Assign Role <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editingUser.roleId || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, roleId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {roles.map(r => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Assign Branch <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={editingUser.branchId || ''}
                    onChange={(e) => setEditingUser({ ...editingUser, branchId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.branchName}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-2">
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    {editingUser.id ? 'Reset Password (Leave blank to retain current)' : 'Account Initial Password *'}
                  </label>
                  <input
                    type="password"
                    required={!editingUser.id}
                    value={userPassword}
                    onChange={(e) => setUserPassword(e.target.value)}
                    placeholder={editingUser.id ? '••••••••' : 'Enter strong password'}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  {editingUser.id ? 'Save Changes' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ROLE PERMISSIONS MATRIX MODAL */}
      {isRoleModalOpen && editingRole && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {editingRole.id ? `Permission Matrix: ${editingRole.name}` : 'Create Custom Role & Matrix'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Toggle fine-grained module privileges for this security role.
                </p>
              </div>
              <button onClick={() => setIsRoleModalOpen(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveRole} className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Role Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={editingRole.name || ''}
                    onChange={(e) => setEditingRole({ ...editingRole, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={editingRole.description || ''}
                    onChange={(e) => setEditingRole({ ...editingRole, description: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Matrix Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Module</th>
                      {PERMISSIONS_LIST.map(p => (
                        <th key={p} className="py-2.5 px-2 text-center capitalize">{p}</th>
                      ))}
                      <th className="py-2.5 px-2 text-right">Quick</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {MODULES_LIST.map(m => {
                      const granted = editingRole.permissions?.[m.key] || [];
                      const allGranted = granted.length === PERMISSIONS_LIST.length;

                      return (
                        <tr key={m.key} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <td className="py-2 px-3 font-medium text-slate-800 dark:text-slate-200">
                            {m.label}
                          </td>
                          {PERMISSIONS_LIST.map(p => {
                            const isChecked = granted.includes(p);
                            return (
                              <td key={p} className="py-2 px-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  onChange={() => togglePermission(m.key, p)}
                                  className="w-3.5 h-3.5 text-blue-600 rounded cursor-pointer"
                                />
                              </td>
                            );
                          })}
                          <td className="py-2 px-2 text-right">
                            <button
                              type="button"
                              onClick={() => toggleAllForModule(m.key)}
                              className="text-[10px] text-blue-600 dark:text-blue-400 font-semibold hover:underline"
                            >
                              {allGranted ? 'None' : 'All'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsRoleModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  Save Role Permissions
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
