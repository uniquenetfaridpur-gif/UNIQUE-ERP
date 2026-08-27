import React, { useState, useMemo } from 'react';
import { useSettings } from '../../context/SettingsContext';
import {
  Building,
  User,
  Users,
  Shield,
  GitBranch,
  Network,
  Package,
  Router,
  Server,
  Radio,
  Wifi,
  Layers,
  Activity,
  DollarSign,
  Receipt,
  CreditCard,
  Store,
  FolderTree,
  Percent,
  Globe,
  Target,
  LifeBuoy,
  Users2,
  Boxes,
  Building2,
  Truck,
  Briefcase,
  Award,
  Fingerprint,
  CalendarDays,
  MessageSquare,
  Mail,
  Bell,
  FileText,
  DatabaseBackup,
  Wrench,
  Database,
  KeyRound,
  Sliders,
  Share2,
  ChevronDown,
  ChevronRight,
  Search,
  CheckCircle2,
  Pin,
  PinOff
} from 'lucide-react';

interface NavGroup {
  id: string;
  label: string;
  items: {
    id: string;
    label: string;
    icon: React.ElementType;
    badge?: string;
  }[];
}

const NAVIGATION_GROUPS: NavGroup[] = [
  {
    id: 'general',
    label: 'MAIN',
    items: [
      { id: 'company', label: 'Company Profile', icon: Building },
      { id: 'profile', label: 'My Profile', icon: User },
      { id: 'users-roles', label: 'Users & Roles', icon: Users, badge: 'RBAC' },
      { id: 'security', label: 'Security Control', icon: Shield },
      { id: 'branches', label: 'Branches & POPs', icon: GitBranch }
    ]
  },
  {
    id: 'isp',
    label: 'ISP CORE',
    items: [
      { id: 'isp-general', label: 'General ISP', icon: Network },
      { id: 'isp-packages', label: 'Packages & Tariffs', icon: Package },
      { id: 'mikrotik', label: 'MikroTik Config', icon: Router, badge: 'API' },
      { id: 'radius', label: 'RADIUS Auth', icon: Server },
      { id: 'olt', label: 'OLT / ONT / ONU', icon: Radio },
      { id: 'onu', label: 'ONU Auto-Discovery', icon: Wifi },
      { id: 'ip-pools', label: 'IP Pools & VLAN', icon: Layers },
      { id: 'vlans', label: 'VLAN Management', icon: Share2 },
      { id: 'bandwidth', label: 'Bandwidth & QoS', icon: Sliders },
      { id: 'network-monitoring', label: 'Network Monitoring', icon: Activity, badge: 'Live' }
    ]
  },
  {
    id: 'finance',
    label: 'FINANCE & BILLING',
    items: [
      { id: 'finance', label: 'General Finance', icon: DollarSign },
      { id: 'billing', label: 'Invoice & Billing', icon: Receipt },
      { id: 'payment-gateways', label: 'Payment Gateways', icon: CreditCard, badge: 'MFS' },
      { id: 'pos-cash', label: 'POS & Cash Drawer', icon: Store },
      { id: 'chart-of-accounts', label: 'Chart of Accounts', icon: FolderTree },
      { id: 'tax-vat', label: 'Tax & VAT Rules', icon: Percent }
    ]
  },
  {
    id: 'crm',
    label: 'CUSTOMER & CRM',
    items: [
      { id: 'customer-portal', label: 'Subscriber Portal', icon: Globe },
      { id: 'lead-pipeline', label: 'Lead Funnel & Pipeline', icon: Target },
      { id: 'support-tickets', label: 'Helpdesk & Ticket SLA', icon: LifeBuoy, badge: 'SLA' },
      { id: 'resellers', label: 'Reseller Network', icon: Users2 }
    ]
  },
  {
    id: 'inventory',
    label: 'INVENTORY & LOGISTICS',
    items: [
      { id: 'inventory', label: 'Inventory Valuation', icon: Boxes },
      { id: 'warehouses', label: 'Warehouses & Depots', icon: Building2 },
      { id: 'suppliers', label: 'Hardware Vendors', icon: Truck }
    ]
  },
  {
    id: 'hr',
    label: 'HR & PAYROLL',
    items: [
      { id: 'hr', label: 'HR Policy & Payroll', icon: Briefcase },
      { id: 'designations', label: 'Designations', icon: Award },
      { id: 'attendance', label: 'Biometric Attendance', icon: Fingerprint, badge: 'TCP' },
      { id: 'leave-types', label: 'Leave Quotas', icon: CalendarDays }
    ]
  },
  {
    id: 'communications',
    label: 'COMMUNICATIONS',
    items: [
      { id: 'sms-gateway', label: 'SMS Masking Gateway', icon: MessageSquare, badge: 'SMS' },
      { id: 'email-smtp', label: 'SMTP Email Relay', icon: Mail },
      { id: 'notification-templates', label: 'Message Templates', icon: Bell }
    ]
  },
  {
    id: 'system',
    label: 'INFRASTRUCTURE & SYSTEM',
    items: [
      { id: 'audit-logs', label: 'Audit Trail & Forensics', icon: FileText, badge: 'Logs' },
      { id: 'backup-restore', label: 'Database Backup', icon: DatabaseBackup },
      { id: 'system-maintenance', label: 'Maintenance & Cache', icon: Wrench },
      { id: 'database', label: 'Database Settings', icon: Database },
      { id: 'api-webhooks', label: 'API & Webhooks', icon: KeyRound, badge: 'v1' }
    ]
  }
];

const ALL_NAV_ITEMS_MAP: Record<string, { id: string; label: string; icon: React.ElementType; badge?: string }> = {};
NAVIGATION_GROUPS.forEach(group => {
  group.items.forEach(item => {
    ALL_NAV_ITEMS_MAP[item.id] = item;
  });
});

export const Sidebar: React.FC<{ isOpenMobile: boolean; onCloseMobile: () => void }> = ({
  isOpenMobile,
  onCloseMobile
}) => {
  const {
    company,
    currentSection,
    setCurrentSection,
    pinnedSections,
    togglePinSection,
    isSectionPinned
  } = useSettings();
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});
  const [filterQuery, setFilterQuery] = useState('');

  const toggleGroup = (groupId: string) => {
    setCollapsedGroups(prev => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const handleSelect = (id: string) => {
    setCurrentSection(id);
    onCloseMobile();
  };

  const filteredGroups = useMemo(() => {
    if (!filterQuery.trim()) return NAVIGATION_GROUPS;
    const q = filterQuery.toLowerCase();
    return NAVIGATION_GROUPS.map(group => ({
      ...group,
      items: group.items.filter(item =>
        item.label.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
      )
    })).filter(group => group.items.length > 0);
  }, [filterQuery]);

  const filteredPinnedItems = useMemo(() => {
    if (!filterQuery.trim()) return pinnedSections;
    const q = filterQuery.toLowerCase();
    return pinnedSections.filter(id => {
      const item = ALL_NAV_ITEMS_MAP[id];
      if (!item) return id.toLowerCase().includes(q);
      return (
        item.label.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.badge && item.badge.toLowerCase().includes(q))
      );
    });
  }, [pinnedSections, filterQuery]);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        id="settings-sidebar"
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#0f172a] text-slate-400 flex flex-col shrink-0 transition-transform duration-200 lg:static lg:translate-x-0 ${
          isOpenMobile ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div 
          onClick={() => handleSelect('company')}
          className="p-5 border-b border-slate-800 flex items-center gap-3 cursor-pointer group select-none"
        >
          {company?.logoUrl ? (
            <img
              src={company.logoUrl}
              alt="Logo"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-md object-cover border border-slate-700 bg-slate-800 p-0.5"
            />
          ) : (
            <div className="w-8 h-8 bg-indigo-500 rounded flex items-center justify-center text-white font-bold text-xs shadow-inner shrink-0">
              ERP
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-white font-bold text-sm leading-tight truncate group-hover:text-indigo-300 transition-colors">
              {company?.companyName || 'SkyNet ISP'}
            </h1>
            <p className="text-[10px] text-slate-400 opacity-75 uppercase tracking-widest font-semibold">
              Enterprise Suite
            </p>
          </div>
        </div>

        {/* Quick Search in Sidebar */}
        <div className="p-4 border-b border-slate-800/80">
          <div className="relative">
            <input
              type="text"
              placeholder="Search settings..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="w-full bg-slate-800 border-none rounded-md py-1.5 pl-8 pr-3 text-xs text-slate-300 placeholder:text-slate-500 focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
            />
            <div className="absolute left-2.5 top-2 text-slate-500">
              <Search className="w-3.5 h-3.5" />
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5 custom-scrollbar">
          {/* Pinned / Bookmarked Sections */}
          <div className="mb-3 px-1">
            <div 
              onClick={() => !filterQuery && toggleGroup('pinned')}
              className="px-2 py-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center justify-between cursor-pointer hover:text-indigo-300 select-none bg-indigo-950/40 rounded-md border border-indigo-900/50 mb-1 transition-colors"
            >
              <div className="flex items-center gap-1.5">
                <Pin className="w-3 h-3 text-indigo-400 fill-indigo-400/40" />
                <span>PINNED ({pinnedSections.length})</span>
              </div>
              {!filterQuery && (
                <span className="text-indigo-400">
                  {collapsedGroups['pinned'] ? (
                    <ChevronRight className="w-3 h-3" />
                  ) : (
                    <ChevronDown className="w-3 h-3" />
                  )}
                </span>
              )}
            </div>

            {!collapsedGroups['pinned'] && (
              <div className="space-y-0.5 mt-1">
                {filteredPinnedItems.length === 0 ? (
                  <div className="px-3 py-2 text-[11px] text-slate-500 italic bg-slate-800/30 rounded border border-dashed border-slate-800 text-center">
                    {filterQuery ? 'No matching pinned pages' : 'No pinned pages yet. Click the pin icon on any page.'}
                  </div>
                ) : (
                  filteredPinnedItems.map(pinnedId => {
                    const item: { id: string; label: string; icon: React.ElementType; badge?: string } = ALL_NAV_ITEMS_MAP[pinnedId] || {
                      id: pinnedId,
                      label: pinnedId.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
                      icon: Sliders,
                      badge: undefined
                    };
                    const Icon = item.icon;
                    const isActive = currentSection === item.id;
                    return (
                      <div
                        key={`pinned-${item.id}`}
                        className={`group relative flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-indigo-600/20 text-indigo-300 font-semibold border-l-2 border-indigo-500'
                            : 'hover:bg-slate-800/90 hover:text-slate-200 text-slate-300 bg-slate-800/40'
                        }`}
                      >
                        <button
                          id={`pinned-nav-${item.id}`}
                          onClick={() => handleSelect(item.id)}
                          className="flex-1 flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                          title={`Navigate to ${item.label}`}
                        >
                          <Icon
                            className={`w-3.5 h-3.5 flex-shrink-0 transition-colors ${
                              isActive ? 'text-indigo-400' : 'text-indigo-400/80 group-hover:text-indigo-300'
                            }`}
                          />
                          <span className="truncate text-xs">{item.label}</span>
                        </button>

                        <div className="flex items-center gap-1 shrink-0 ml-1">
                          {item.badge && (
                            <span
                              className={`text-[8px] font-bold px-1 py-0.2 rounded uppercase tracking-wider ${
                                isActive
                                  ? 'bg-indigo-500/30 text-indigo-200'
                                  : 'bg-slate-700/60 text-slate-400'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              togglePinSection(item.id);
                            }}
                            title="Unpin from quick navigation"
                            className="opacity-60 hover:opacity-100 p-1 hover:bg-slate-700 text-slate-400 hover:text-rose-400 rounded transition-all cursor-pointer"
                          >
                            <PinOff className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

          {/* Standard Navigation Categories */}
          {filteredGroups.map(group => {
            const isCollapsed = collapsedGroups[group.id] && !filterQuery;
            return (
              <div key={group.id} className="mb-2">
                {/* Group Category Header */}
                <div 
                  onClick={() => !filterQuery && toggleGroup(group.id)}
                  className="px-2 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center justify-between cursor-pointer hover:text-slate-400 select-none"
                >
                  <span>{group.label}</span>
                  {!filterQuery && (
                    <span className="text-slate-600">
                      {isCollapsed ? (
                        <ChevronRight className="w-3 h-3" />
                      ) : (
                        <ChevronDown className="w-3 h-3" />
                      )}
                    </span>
                  )}
                </div>

                {/* Sub-items */}
                {!isCollapsed && (
                  <div className="space-y-0.5">
                    {group.items.map(item => {
                      const Icon = item.icon;
                      const isActive = currentSection === item.id;
                      const isPinned = isSectionPinned(item.id);
                      return (
                        <div
                          key={item.id}
                          className={`group flex items-center justify-between px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-indigo-600/15 text-indigo-400 font-semibold'
                              : 'hover:bg-slate-800 hover:text-slate-200 text-slate-400'
                          }`}
                        >
                          <button
                            id={`nav-${item.id}`}
                            onClick={() => handleSelect(item.id)}
                            className="flex-1 flex items-center gap-3 min-w-0 text-left cursor-pointer"
                            title={item.label}
                          >
                            <Icon
                              className={`w-4 h-4 flex-shrink-0 transition-colors ${
                                isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300'
                              }`}
                            />
                            <span className="truncate">{item.label}</span>
                          </button>

                          <div className="flex items-center gap-1 shrink-0 ml-1">
                            {item.badge && (
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                                  isActive
                                    ? 'bg-indigo-500/20 text-indigo-300'
                                    : 'bg-slate-800 text-slate-500 group-hover:bg-slate-700 group-hover:text-slate-300'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                togglePinSection(item.id);
                              }}
                              title={isPinned ? 'Unpin from quick navigation' : 'Pin to quick navigation'}
                              className={`p-1 rounded transition-all cursor-pointer ${
                                isPinned
                                  ? 'text-indigo-400 opacity-100 hover:bg-slate-700'
                                  : 'text-slate-500 opacity-0 group-hover:opacity-100 hover:bg-slate-700 hover:text-slate-200'
                              }`}
                            >
                              <Pin className={`w-3 h-3 ${isPinned ? 'fill-indigo-400/40 text-indigo-400' : ''}`} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Sidebar Footer System Health */}
        <div className="p-4 border-t border-slate-800 bg-[#0b1120] shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-[11px] text-slate-400 font-medium">System Health: Healthy</span>
            </div>
            <span className="text-[10px] font-mono text-slate-500">v5.14</span>
          </div>
        </div>
      </aside>
    </>
  );
};

