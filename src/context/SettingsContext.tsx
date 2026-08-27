import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { apiFetch } from '../lib/api';
import { User, Role, Branch, CompanySettings } from '../types';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  timestamp: number;
}

export interface SectionMeta {
  id: string;
  title: string;
  parentGroup: string;
  groupId: string;
  defaultGroupSection: string;
  description?: string;
  badge?: string;
}

export const SECTION_PERMISSION_MAP: Record<string, string> = {
  // Main
  company: 'company',
  profile: 'profile',
  'users-roles': 'users',
  security: 'security',
  branches: 'company',

  // ISP Core
  'isp-general': 'isp',
  'isp-packages': 'isp',
  mikrotik: 'isp',
  radius: 'isp',
  olt: 'isp',
  onu: 'isp',
  'ip-pools': 'isp',
  vlans: 'isp',
  bandwidth: 'isp',
  'network-monitoring': 'isp',

  // Finance & Billing
  finance: 'finance',
  billing: 'billing',
  'payment-gateways': 'finance',
  'pos-cash': 'finance',
  'chart-of-accounts': 'finance',
  'tax-vat': 'finance',

  // Customer & CRM
  'customer-portal': 'crm',
  'lead-pipeline': 'crm',
  'support-tickets': 'crm',
  resellers: 'crm',

  // Inventory & Logistics
  inventory: 'inventory',
  warehouses: 'inventory',
  suppliers: 'inventory',

  // HR & Payroll
  hr: 'hr',
  designations: 'hr',
  attendance: 'hr',
  'leave-types': 'hr',

  // Communications
  'sms-gateway': 'communications',
  'email-smtp': 'communications',
  'notification-templates': 'communications',

  // Infrastructure & System
  'audit-logs': 'system',
  'backup-restore': 'system',
  'system-maintenance': 'system',
  database: 'system',
  'api-webhooks': 'system',
};

export const hasSectionPermission = (role: Role | null, sectionId: string): boolean => {
  if (!role) return false;
  if (sectionId === 'profile' || sectionId === 'company') return true;
  if (role.permissions?.['*']?.includes('*')) return true;

  const requiredModule = SECTION_PERMISSION_MAP[sectionId] || 'company';
  const modulePerms = role.permissions?.[requiredModule] || role.permissions?.['*'];
  return !!(modulePerms && modulePerms.length > 0);
};

export const SETTINGS_SECTION_MAP: Record<string, SectionMeta> = {
  // Main
  company: {
    id: 'company',
    title: 'Company Profile',
    parentGroup: 'Main',
    groupId: 'general',
    defaultGroupSection: 'company',
    description: 'Corporate branding, legal identity & localization'
  },
  profile: {
    id: 'profile',
    title: 'My Profile & Security',
    parentGroup: 'Main',
    groupId: 'general',
    defaultGroupSection: 'profile',
    description: 'Firebase authentication, active sessions & credentials'
  },
  'users-roles': {
    id: 'users-roles',
    title: 'Users & Roles (RBAC)',
    parentGroup: 'Main',
    groupId: 'general',
    defaultGroupSection: 'users-roles',
    description: 'RBAC permissions & team access control',
    badge: 'RBAC'
  },
  security: {
    id: 'security',
    title: 'Security Control',
    parentGroup: 'Main',
    groupId: 'general',
    defaultGroupSection: 'security',
    description: '2FA enforcement & login protections'
  },
  branches: {
    id: 'branches',
    title: 'Branches & POPs',
    parentGroup: 'Main',
    groupId: 'general',
    defaultGroupSection: 'branches',
    description: 'Regional POPs and branch office hierarchies'
  },

  // ISP Core
  'isp-general': {
    id: 'isp-general',
    title: 'General ISP',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'isp-general',
    description: 'ISP operating parameters & network defaults'
  },
  'isp-packages': {
    id: 'isp-packages',
    title: 'Packages & Tariffs',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'isp-packages',
    description: 'Bandwidth plans, fair usage & price tiers'
  },
  mikrotik: {
    id: 'mikrotik',
    title: 'MikroTik Config',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'mikrotik',
    description: 'RouterOS API integration, queues & PPPoE',
    badge: 'API'
  },
  radius: {
    id: 'radius',
    title: 'RADIUS Auth',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'radius',
    description: 'AAA server authentication & NAS clients'
  },
  olt: {
    id: 'olt',
    title: 'OLT / ONT / ONU',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'olt',
    description: 'EPON/GPON optical line terminal management'
  },
  onu: {
    id: 'onu',
    title: 'ONU Auto-Discovery',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'onu',
    description: 'Zero-touch provisioning & optical diagnostics'
  },
  'ip-pools': {
    id: 'ip-pools',
    title: 'IP Pools & Subnets',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'ip-pools',
    description: 'Public/Private IPv4/IPv6 address blocks'
  },
  vlans: {
    id: 'vlans',
    title: 'VLAN Management',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'vlans',
    description: 'QinQ, trunking & interface assignments'
  },
  bandwidth: {
    id: 'bandwidth',
    title: 'Bandwidth & QoS',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'bandwidth',
    description: 'Traffic shaping, burst limits & prioritization'
  },
  'network-monitoring': {
    id: 'network-monitoring',
    title: 'Network Monitoring',
    parentGroup: 'ISP Core',
    groupId: 'isp',
    defaultGroupSection: 'network-monitoring',
    description: 'SNMP polling, latency graphs & alarm triggers',
    badge: 'Live'
  },

  // Finance & Billing
  finance: {
    id: 'finance',
    title: 'General Finance',
    parentGroup: 'Finance & Billing',
    groupId: 'finance',
    defaultGroupSection: 'finance',
    description: 'Fiscal calendars, credit limits & policies'
  },
  billing: {
    id: 'billing',
    title: 'Invoice & Billing',
    parentGroup: 'Finance & Billing',
    groupId: 'finance',
    defaultGroupSection: 'billing',
    description: 'Automated invoice generation & billing cycles'
  },
  'payment-gateways': {
    id: 'payment-gateways',
    title: 'Payment Gateways (MFS)',
    parentGroup: 'Finance & Billing',
    groupId: 'finance',
    defaultGroupSection: 'payment-gateways',
    description: 'bKash, Nagad, Rocket & card checkout APIs',
    badge: 'MFS'
  },
  'pos-cash': {
    id: 'pos-cash',
    title: 'POS & Cash Drawer',
    parentGroup: 'Finance & Billing',
    groupId: 'finance',
    defaultGroupSection: 'pos-cash',
    description: 'Over-the-counter receipts & cash shifts'
  },
  'chart-of-accounts': {
    id: 'chart-of-accounts',
    title: 'Chart of Accounts (GL)',
    parentGroup: 'Finance & Billing',
    groupId: 'finance',
    defaultGroupSection: 'chart-of-accounts',
    description: 'General ledger, assets & equity structure'
  },
  'tax-vat': {
    id: 'tax-vat',
    title: 'Tax, VAT & Withholding',
    parentGroup: 'Finance & Billing',
    groupId: 'finance',
    defaultGroupSection: 'tax-vat',
    description: 'Government VAT rates & withholding schedules'
  },

  // Customer & CRM
  'customer-portal': {
    id: 'customer-portal',
    title: 'Subscriber Portal',
    parentGroup: 'Customer & CRM',
    groupId: 'crm',
    defaultGroupSection: 'customer-portal',
    description: 'Client self-service dashboard & payment gateway'
  },
  'lead-pipeline': {
    id: 'lead-pipeline',
    title: 'Lead Funnel & Pipeline',
    parentGroup: 'Customer & CRM',
    groupId: 'crm',
    defaultGroupSection: 'lead-pipeline',
    description: 'Inquiry stages, survey assignments & conversion'
  },
  'support-tickets': {
    id: 'support-tickets',
    title: 'Helpdesk & Ticket SLA',
    parentGroup: 'Customer & CRM',
    groupId: 'crm',
    defaultGroupSection: 'support-tickets',
    description: 'Resolution escalations & support categories',
    badge: 'SLA'
  },
  resellers: {
    id: 'resellers',
    title: 'Reseller Network',
    parentGroup: 'Customer & CRM',
    groupId: 'crm',
    defaultGroupSection: 'resellers',
    description: 'LCO commissions, sub-billing & package quotas'
  },

  // Inventory & Logistics
  inventory: {
    id: 'inventory',
    title: 'Inventory Valuation',
    parentGroup: 'Inventory & Logistics',
    groupId: 'inventory',
    defaultGroupSection: 'inventory',
    description: 'FIFO/LIFO costing & stock tracking'
  },
  warehouses: {
    id: 'warehouses',
    title: 'Warehouses & Depots',
    parentGroup: 'Inventory & Logistics',
    groupId: 'inventory',
    defaultGroupSection: 'warehouses',
    description: 'Physical storage locations & bin management'
  },
  suppliers: {
    id: 'suppliers',
    title: 'Hardware Vendors',
    parentGroup: 'Inventory & Logistics',
    groupId: 'inventory',
    defaultGroupSection: 'suppliers',
    description: 'Procurement suppliers & contact registries'
  },

  // HR & Payroll
  hr: {
    id: 'hr',
    title: 'HR Policy & Payroll',
    parentGroup: 'HR & Payroll',
    groupId: 'hr',
    defaultGroupSection: 'hr',
    description: 'Salary structures, deductions & compensation'
  },
  designations: {
    id: 'designations',
    title: 'Job Designations',
    parentGroup: 'HR & Payroll',
    groupId: 'hr',
    defaultGroupSection: 'designations',
    description: 'Job titles, seniority bands & hierarchies'
  },
  attendance: {
    id: 'attendance',
    title: 'Biometric Attendance',
    parentGroup: 'HR & Payroll',
    groupId: 'hr',
    defaultGroupSection: 'attendance',
    description: 'ZKTeco / TCP biometric device sync & shifts',
    badge: 'TCP'
  },
  'leave-types': {
    id: 'leave-types',
    title: 'Leave Quotas & Policy',
    parentGroup: 'HR & Payroll',
    groupId: 'hr',
    defaultGroupSection: 'leave-types',
    description: 'Annual quotas, carry-forward & approval flows'
  },

  // Communications
  'sms-gateway': {
    id: 'sms-gateway',
    title: 'SMS Masking Gateway',
    parentGroup: 'Communications',
    groupId: 'communications',
    defaultGroupSection: 'sms-gateway',
    description: 'HTTP API gateways & dynamic balance monitoring',
    badge: 'SMS'
  },
  'email-smtp': {
    id: 'email-smtp',
    title: 'SMTP Email Relay',
    parentGroup: 'Communications',
    groupId: 'communications',
    defaultGroupSection: 'email-smtp',
    description: 'Outbound mail server, SSL/TLS & DKIM'
  },
  'notification-templates': {
    id: 'notification-templates',
    title: 'Message Templates',
    parentGroup: 'Communications',
    groupId: 'communications',
    defaultGroupSection: 'notification-templates',
    description: 'SMS and email trigger templates with placeholders'
  },

  // Infrastructure & System
  'audit-logs': {
    id: 'audit-logs',
    title: 'Audit Trail & Forensics',
    parentGroup: 'Infrastructure & System',
    groupId: 'system',
    defaultGroupSection: 'audit-logs',
    description: 'Immutable system logs & operator activity',
    badge: 'Logs'
  },
  'backup-restore': {
    id: 'backup-restore',
    title: 'Database Backup & Restore',
    parentGroup: 'Infrastructure & System',
    groupId: 'system',
    defaultGroupSection: 'backup-restore',
    description: 'Automated snapshots, Google Drive & S3 backup'
  },
  'system-maintenance': {
    id: 'system-maintenance',
    title: 'Maintenance & Cache',
    parentGroup: 'Infrastructure & System',
    groupId: 'system',
    defaultGroupSection: 'system-maintenance',
    description: 'Redis flush, log rotation & optimization'
  },
  database: {
    id: 'database',
    title: 'Database Settings',
    parentGroup: 'Infrastructure & System',
    groupId: 'system',
    defaultGroupSection: 'database',
    description: 'PostgreSQL connection pool & replication'
  },
  'api-webhooks': {
    id: 'api-webhooks',
    title: 'REST API & Webhooks',
    parentGroup: 'Infrastructure & System',
    groupId: 'system',
    defaultGroupSection: 'api-webhooks',
    description: 'Bearer token keys & event webhook subscriptions',
    badge: 'v1'
  }
};

export const getSectionMeta = (sectionId: string): SectionMeta => {
  if (SETTINGS_SECTION_MAP[sectionId]) {
    return SETTINGS_SECTION_MAP[sectionId];
  }
  const formattedTitle = sectionId
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  return {
    id: sectionId,
    title: formattedTitle,
    parentGroup: 'Configuration',
    groupId: 'general',
    defaultGroupSection: sectionId,
    description: 'Manage settings and system configurations'
  };
};

interface SettingsContextType {
  // Navigation & Sections
  currentSection: string;
  setCurrentSection: (section: string) => void;
  currentSectionMeta: SectionMeta;
  canAccessSection: (sectionId: string) => boolean;

  // Firebase Auth & Session State
  authUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, fullName: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  sendVerificationEmail: () => Promise<void>;
  demoLogin: (roleId?: string) => Promise<void>;

  // Operator Profile & RBAC
  currentUser: User | null;
  currentRole: Role | null;
  availableRoles: Role[];
  branches: Branch[];
  company: CompanySettings | null;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  pinnedSections: string[];
  togglePinSection: (sectionId: string) => void;
  isSectionPinned: (sectionId: string) => boolean;
  isDirty: boolean;
  setIsDirty: (dirty: boolean) => void;
  showToast: (message: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  switchRole: (roleId: string) => Promise<void>;
  refreshGlobalState: () => Promise<void>;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  activeBranchId: string;
  setActiveBranchId: (id: string) => void;
  themeMode: 'light' | 'dark';
  setThemeMode: (mode: 'light' | 'dark') => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentSection, setCurrentSectionState] = useState<string>('company');
  const [authUser, setAuthUser] = useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);

  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentRole, setCurrentRole] = useState<Role | null>(null);
  const [availableRoles, setAvailableRoles] = useState<Role[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [company, setCompany] = useState<CompanySettings | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isDirty, setIsDirty] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [activeBranchId, setActiveBranchId] = useState<string>('all');
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newToast: ToastItem = { id, message, type, timestamp: Date.now() };
    setToasts(prev => [...prev, newToast]);

    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500);
  }, []);

  // Pinned sections for rapid sidebar bookmarks
  const [pinnedSections, setPinnedSections] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('erp_pinned_sections');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback
    }
    return ['company', 'profile', 'mikrotik', 'billing', 'users-roles'];
  });

  const togglePinSection = useCallback((sectionId: string) => {
    setPinnedSections(prev => {
      let updated: string[];
      if (prev.includes(sectionId)) {
        updated = prev.filter(id => id !== sectionId);
        showToast('Removed from pinned sections', 'info');
      } else {
        updated = [...prev, sectionId];
        showToast('Added to pinned sections', 'success');
      }
      try {
        localStorage.setItem('erp_pinned_sections', JSON.stringify(updated));
      } catch {
        // Storage failure fallback
      }
      return updated;
    });
  }, [showToast]);

  const isSectionPinned = useCallback((sectionId: string) => {
    return pinnedSections.includes(sectionId);
  }, [pinnedSections]);

  const syncFirebaseUserToBackend = useCallback(async (fbUser: FirebaseUser) => {
    try {
      const response = await apiFetch<{
        success: boolean;
        user: User;
        role: Role;
        availableRoles: Role[];
        branches: Branch[];
      }>('/auth/sync-firebase', {
        method: 'POST',
        body: JSON.stringify({
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName,
          photoURL: fbUser.photoURL
        })
      });

      if (response.success) {
        setCurrentUser(response.user);
        setCurrentRole(response.role);
        setAvailableRoles(response.availableRoles || []);
        setBranches(response.branches || []);
      }
    } catch (err: any) {
      console.warn('Backend Firebase session sync notice:', err.message);
    }
  }, []);

  const refreshGlobalState = useCallback(async () => {
    setIsLoading(true);
    try {
      const authData = await apiFetch<{
        user: User;
        role: Role;
        availableRoles: Role[];
        branches: Branch[];
      }>('/auth/me');

      const companyData = await apiFetch<CompanySettings>('/settings/company');
      const appearanceData = await apiFetch<{ themeMode: 'light' | 'dark' | 'system' }>('/settings/appearance');

      setCurrentUser(authData.user);
      setCurrentRole(authData.role);
      setAvailableRoles(authData.availableRoles || []);
      setBranches(authData.branches || []);
      setCompany(companyData);
      if (appearanceData?.themeMode === 'dark') {
        setThemeMode('dark');
      }
    } catch (err: any) {
      console.error('Failed to load global ERP settings state:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Firebase Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);
      setIsAuthLoading(false);

      if (user) {
        await syncFirebaseUserToBackend(user);
      } else {
        // Refresh base session state
        await refreshGlobalState();
      }
    });

    return () => unsubscribe();
  }, [syncFirebaseUserToBackend, refreshGlobalState]);

  // Global Keyboard Shortcut for Search (Ctrl+K or Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const canAccessSection = useCallback((sectionId: string): boolean => {
    return hasSectionPermission(currentRole, sectionId);
  }, [currentRole]);

  const setCurrentSection = (section: string) => {
    if (isDirty) {
      if (!window.confirm('You have unsaved changes in this settings module. Are you sure you want to discard changes and navigate away?')) {
        return;
      }
      setIsDirty(false);
    }
    setCurrentSectionState(section);
  };

  const loginWithEmail = async (email: string, pass: string) => {
    const credential = await signInWithEmailAndPassword(auth, email, pass);
    await syncFirebaseUserToBackend(credential.user);
    showToast(`Signed in securely as ${credential.user.email}`, 'success');
  };

  const signUpWithEmail = async (email: string, pass: string, name: string) => {
    const credential = await createUserWithEmailAndPassword(auth, email, pass);
    if (name) {
      await updateProfile(credential.user, { displayName: name });
    }
    await syncFirebaseUserToBackend(credential.user);
    showToast(`Account registered and verified for ${name || email}`, 'success');
  };

  const loginWithGoogle = async () => {
    const credential = await signInWithPopup(auth, googleAuthProvider);
    await syncFirebaseUserToBackend(credential.user);
    showToast(`Signed in with Google Workspace as ${credential.user.email}`, 'success');
  };

  const logout = async () => {
    try {
      await apiFetch('/auth/logout-firebase', { method: 'POST' });
    } catch (e) {
      // ignore
    }
    await signOut(auth);
    setAuthUser(null);
    await refreshGlobalState();
    showToast('Signed out of operator session', 'info');
  };

  const sendPasswordReset = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
    showToast(`Password reset link dispatched to ${email}`, 'success');
  };

  const sendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
      showToast(`Verification email dispatched to ${auth.currentUser.email}`, 'success');
    } else {
      throw new Error('No active user logged in');
    }
  };

  const demoLogin = async (roleId: string = 'role_super_admin') => {
    await switchRole(roleId);
    showToast(`Active session established with role context`, 'success');
  };

  const switchRole = async (roleId: string) => {
    try {
      const res = await apiFetch<{ success: boolean; user: User; role: Role }>('/auth/switch-role', {
        method: 'POST',
        body: JSON.stringify({ roleId })
      });
      if (res.success) {
        setCurrentUser(res.user);
        setCurrentRole(res.role);
        showToast(`Switched active context to: ${res.role.name}`, 'info');
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to switch role', 'error');
    }
  };

  const currentSectionMeta = useMemo(() => {
    return getSectionMeta(currentSection);
  }, [currentSection]);

  const isAuthenticated = !!authUser || !!currentUser;

  return (
    <SettingsContext.Provider
      value={{
        currentSection,
        setCurrentSection,
        currentSectionMeta,
        canAccessSection,
        authUser,
        isAuthenticated,
        isAuthLoading,
        isAuthModalOpen,
        setIsAuthModalOpen,
        loginWithEmail,
        signUpWithEmail,
        loginWithGoogle,
        logout,
        sendPasswordReset,
        sendVerificationEmail,
        demoLogin,
        currentUser,
        currentRole,
        availableRoles,
        branches,
        company,
        isLoading,
        setIsLoading,
        pinnedSections,
        togglePinSection,
        isSectionPinned,
        isDirty,
        setIsDirty,
        showToast,
        switchRole,
        refreshGlobalState,
        isSearchOpen,
        setIsSearchOpen,
        activeBranchId,
        setActiveBranchId,
        themeMode,
        setThemeMode
      }}
    >
      <div className={themeMode === 'dark' ? 'dark' : ''}>
        {children}
      </div>

      {/* Global Toast Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center justify-between px-4 py-3 rounded-lg shadow-xl text-sm font-medium transition-all duration-300 transform translate-y-0 ${
              toast.type === 'success'
                ? 'bg-emerald-800 text-white border border-emerald-700'
                : toast.type === 'error'
                ? 'bg-rose-800 text-white border border-rose-700'
                : toast.type === 'warning'
                ? 'bg-amber-800 text-white border border-amber-700'
                : 'bg-slate-800 text-white border border-slate-700'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {toast.type === 'success' && <span className="text-emerald-300 font-bold">✓</span>}
              {toast.type === 'error' && <span className="text-rose-300 font-bold">✕</span>}
              {toast.type === 'warning' && <span className="text-amber-300 font-bold">⚠</span>}
              {toast.type === 'info' && <span className="text-blue-300 font-bold">ℹ</span>}
              <span>{toast.message}</span>
            </div>
            <button
              onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
              className="text-white/70 hover:text-white ml-3 text-xs uppercase tracking-wider font-semibold"
            >
              Dismiss
            </button>
          </div>
        ))}
      </div>
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
