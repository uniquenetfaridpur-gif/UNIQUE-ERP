import React, { useState } from 'react';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { Header } from './components/common/Header';
import { Breadcrumb } from './components/common/Breadcrumb';
import { Sidebar } from './components/common/Sidebar';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';

// Section Views
import { CompanySettingsView } from './components/sections/CompanySettingsView';
import { ProfileSettingsView } from './components/sections/ProfileSettingsView';
import { UsersAndRolesView } from './components/sections/UsersAndRolesView';
import { SecuritySettingsView } from './components/sections/SecuritySettingsView';
import { BranchesView } from './components/sections/BranchesView';

import { IspGeneralView } from './components/sections/IspGeneralView';
import { IspPackagesView } from './components/sections/IspPackagesView';
import { MikrotikView } from './components/sections/MikrotikView';
import { RadiusView } from './components/sections/RadiusView';
import { OltView } from './components/sections/OltView';
import { OnuSettingsView } from './components/sections/OnuSettingsView';
import { IpPoolsView } from './components/sections/IpPoolsView';
import { VlansView } from './components/sections/VlansView';
import { BandwidthView } from './components/sections/BandwidthView';
import { NetworkMonitoringView } from './components/sections/NetworkMonitoringView';

import { FinanceSettingsView } from './components/sections/FinanceSettingsView';
import { InvoiceBillingView } from './components/sections/InvoiceBillingView';
import { PaymentGatewaysView } from './components/sections/PaymentGatewaysView';
import { PosCashView } from './components/sections/PosCashView';
import { ChartOfAccountsView } from './components/sections/ChartOfAccountsView';
import { TaxVatView } from './components/sections/TaxVatView';

import { CustomerPortalSettingsView } from './components/sections/CustomerPortalSettingsView';
import { LeadManagementView } from './components/sections/LeadManagementView';
import { SupportTicketSettingsView } from './components/sections/SupportTicketSettingsView';
import { ResellerSettingsView } from './components/sections/ResellerSettingsView';

import { InventorySettingsView } from './components/sections/InventorySettingsView';
import { WarehouseView } from './components/sections/WarehouseView';
import { SupplierView } from './components/sections/SupplierView';

import { HrPayrollView } from './components/sections/HrPayrollView';
import { DesignationsView } from './components/sections/DesignationsView';
import { AttendanceSettingsView } from './components/sections/AttendanceSettingsView';
import { LeaveSettingsView } from './components/sections/LeaveSettingsView';

import { SmsGatewayView } from './components/sections/SmsGatewayView';
import { EmailSmtpView } from './components/sections/EmailSmtpView';
import { NotificationTemplatesView } from './components/sections/NotificationTemplatesView';

import { AuditLogsView } from './components/sections/AuditLogsView';
import { BackupRestoreView } from './components/sections/BackupRestoreView';
import { SystemMaintenanceView } from './components/sections/SystemMaintenanceView';
import { DatabaseSettingsView } from './components/sections/DatabaseSettingsView';
import { ApiWebhooksView } from './components/sections/ApiWebhooksView';
import { SkeletonLoader } from './components/common/SkeletonLoader';
import { AccessDeniedView } from './components/common/AccessDeniedView';
import { AuthModal } from './components/common/AuthModal';

const SettingsContent: React.FC = () => {
  const { currentSection, isLoading, canAccessSection } = useSettings();

  const getSkeletonVariant = (section: string): 'table' | 'cards' | 'form' => {
    const tableSections = [
      'users-roles', 'branches', 'mikrotik', 'olt', 'onu', 'ip-pools', 'vlans',
      'payment-gateways', 'pos-cash', 'chart-of-accounts', 'tax-vat', 'lead-pipeline',
      'support-tickets', 'resellers', 'inventory', 'warehouses', 'suppliers',
      'designations', 'attendance', 'leave-types', 'audit-logs', 'api-webhooks'
    ];
    const cardSections = ['isp-packages', 'backup-restore', 'notification-templates'];
    if (tableSections.includes(section)) return 'table';
    if (cardSections.includes(section)) return 'cards';
    return 'form';
  };

  const renderSection = () => {
    if (isLoading) {
      return <SkeletonLoader variant={getSkeletonVariant(currentSection)} />;
    }

    if (!canAccessSection(currentSection)) {
      return <AccessDeniedView sectionId={currentSection} />;
    }

    switch (currentSection) {
      // General
      case 'company': return <CompanySettingsView />;
      case 'profile': return <ProfileSettingsView />;
      case 'users-roles': return <UsersAndRolesView />;
      case 'security': return <SecuritySettingsView />;
      case 'branches': return <BranchesView />;

      // ISP Config
      case 'isp-general': return <IspGeneralView />;
      case 'isp-packages': return <IspPackagesView />;
      case 'mikrotik': return <MikrotikView />;
      case 'radius': return <RadiusView />;
      case 'olt': return <OltView />;
      case 'onu': return <OnuSettingsView />;
      case 'ip-pools': return <IpPoolsView />;
      case 'vlans': return <VlansView />;
      case 'bandwidth': return <BandwidthView />;
      case 'network-monitoring': return <NetworkMonitoringView />;

      // Finance
      case 'finance': return <FinanceSettingsView />;
      case 'billing': return <InvoiceBillingView />;
      case 'payment-gateways': return <PaymentGatewaysView />;
      case 'pos-cash': return <PosCashView />;
      case 'chart-of-accounts': return <ChartOfAccountsView />;
      case 'tax-vat': return <TaxVatView />;

      // CRM
      case 'customer-portal': return <CustomerPortalSettingsView />;
      case 'lead-pipeline': return <LeadManagementView />;
      case 'support-tickets': return <SupportTicketSettingsView />;
      case 'resellers': return <ResellerSettingsView />;

      // Inventory
      case 'inventory': return <InventorySettingsView />;
      case 'warehouses': return <WarehouseView />;
      case 'suppliers': return <SupplierView />;

      // HR
      case 'hr': return <HrPayrollView />;
      case 'designations': return <DesignationsView />;
      case 'attendance': return <AttendanceSettingsView />;
      case 'leave-types': return <LeaveSettingsView />;

      // Communications
      case 'sms-gateway': return <SmsGatewayView />;
      case 'email-smtp': return <EmailSmtpView />;
      case 'notification-templates': return <NotificationTemplatesView />;

      // System
      case 'audit-logs': return <AuditLogsView />;
      case 'backup-restore': return <BackupRestoreView />;
      case 'system-maintenance': return <SystemMaintenanceView />;
      case 'database': return <DatabaseSettingsView />;
      case 'api-webhooks': return <ApiWebhooksView />;

      default: return <CompanySettingsView />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 custom-scrollbar">
      <div className="max-w-7xl mx-auto">
        {renderSection()}
      </div>
    </div>
  );
};

const AppLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { isAuthModalOpen, setIsAuthModalOpen, authUser, currentUser } = useSettings();

  return (
    <div className="h-screen w-full bg-[#f1f5f9] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex overflow-hidden font-sans antialiased">
      <Sidebar
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <Header
          onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        />

        <Breadcrumb />

        <SettingsContent />

        {/* Professional Polish Enterprise Status Footer */}
        <footer className="h-10 bg-white dark:bg-[#0f172a] border-t border-slate-200 dark:border-slate-800 mt-auto flex items-center justify-between px-6 shrink-0 transition-colors">
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Database: Online
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Radius: Stable
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <div className={`w-1.5 h-1.5 rounded-full ${authUser ? 'bg-indigo-500' : 'bg-emerald-500'}`}></div>
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">
                Auth: {authUser ? 'Firebase Synced' : 'Active Session'}
              </span>
            </div>
          </div>
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium font-mono">
            ERP v5.14-stable • Build 2026.08
          </span>
        </footer>
      </div>

      <GlobalSearchModal />
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <SettingsProvider>
      <AppLayout />
    </SettingsProvider>
  );
}

