import fs from 'fs';
import path from 'path';
import {
  CompanySettings,
  User,
  Role,
  SecuritySettings,
  SecurityActivityLog,
  UserSession,
  Branch,
  IspGeneralSettings,
  IspPackage,
  MikrotikServer,
  RadiusServer,
  OltDevice,
  OnuSettings,
  IpPool,
  Vlan,
  BandwidthProfile,
  NetworkMonitoringSettings,
  FinanceSettings,
  InvoiceSettings,
  InventorySettings,
  HrSettings,
  NotificationSettings,
  SmsGatewaySettings,
  SmtpSettings,
  TelegramSettings,
  AutomationRule,
  AppearanceSettings,
  LocalizationSettings,
  Integration,
  ApiKey,
  Webhook,
  AuditLog,
  BackupSettings,
  SystemHealthStatus,
  AboutSystemInfo
} from './types.js';
import { encryptSecret, generateId, hashPassword } from './security.js';

export interface ErpDatabase {
  company: CompanySettings;
  branches: Branch[];
  users: User[];
  roles: Role[];
  sessions: UserSession[];
  securitySettings: SecuritySettings;
  securityLogs: SecurityActivityLog[];
  ispGeneral: IspGeneralSettings;
  ispPackages: IspPackage[];
  mikrotikServers: MikrotikServer[];
  radiusServers: RadiusServer[];
  oltDevices: OltDevice[];
  onuSettings: OnuSettings;
  ipPools: IpPool[];
  vlans: Vlan[];
  bandwidthProfiles: BandwidthProfile[];
  networkMonitoring: NetworkMonitoringSettings;
  finance: FinanceSettings;
  invoice: InvoiceSettings;
  inventory: InventorySettings;
  hr: HrSettings;
  notifications: NotificationSettings;
  sms: SmsGatewaySettings;
  smtp: SmtpSettings;
  telegram: TelegramSettings;
  automation: AutomationRule[];
  appearance: AppearanceSettings;
  localization: LocalizationSettings;
  integrations: Integration[];
  apiKeys: ApiKey[];
  webhooks: Webhook[];
  auditLogs: AuditLog[];
  backupSettings: BackupSettings;
  systemMaintenance: {
    maintenanceMode: boolean;
    maintenanceMessage: string;
    allowedIps: string[];
    cacheLastCleared: string;
    sessionsLastCleared: string;
    indexLastRebuilt: string;
  };
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'erp_settings_db.json');

function createInitialDatabase(): ErpDatabase {
  return {
    company: {
      id: 'comp_001',
      companyName: 'Apex Broadband & Fiber Tech Ltd.',
      legalName: 'Apex Broadband & Information Systems Pvt. Ltd.',
      logoUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=200&auto=format&fit=crop&q=80',
      faviconUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=32&auto=format&fit=crop&q=80',
      address: 'Suite 902, City Heights Tower, 45 Motijheel C/A',
      city: 'Dhaka',
      country: 'Bangladesh',
      postalCode: '1000',
      phone: '+880 2 9568900',
      mobile: '+880 1711 000000',
      email: 'billing@apexbroadband.net',
      website: 'https://www.apexbroadband.net',
      taxId: 'TIN-893049281-K',
      vatNumber: 'BIN-002934812-0101',
      businessRegNumber: 'C-184920/2018',
      currency: 'BDT (৳)',
      timezone: 'Asia/Dhaka (GMT+6)',
      fiscalYearStart: 'July',
      invoiceFooter: 'Thank you for choosing Apex Broadband. For 24/7 technical support call 16299.',
      receiptFooter: 'Computer-generated official money receipt. Verified by Apex Cloud Billing.',
      updatedAt: new Date().toISOString(),
      updatedBy: 'Super Admin'
    },
    branches: [
      {
        id: 'br_hq',
        branchCode: 'HQ-DHK',
        branchName: 'Headquarter Central Hub',
        address: '45 Motijheel C/A, Dhaka 1000',
        phone: '+880 1711 000001',
        email: 'hq@apexbroadband.net',
        managerName: 'Rashidul Hasan',
        status: 'active',
        isHeadquarter: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'br_uttara',
        branchCode: 'BR-UTT',
        branchName: 'Uttara Sector 7 Sub-Center',
        address: 'Plot 12, Road 18, Sector 7, Uttara, Dhaka',
        phone: '+880 1711 000002',
        email: 'uttara@apexbroadband.net',
        managerName: 'Mahfuzur Rahman',
        status: 'active',
        isHeadquarter: false,
        createdAt: '2026-02-15T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'br_ctg',
        branchCode: 'BR-CTG',
        branchName: 'Chattogram Agrabad Branch',
        address: 'Commercial Area, Agrabad, Chattogram',
        phone: '+880 1711 000003',
        email: 'ctg@apexbroadband.net',
        managerName: 'Farid Ahmed',
        status: 'active',
        isHeadquarter: false,
        createdAt: '2026-03-10T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    roles: [
      {
        id: 'role_super_admin',
        name: 'Super Admin',
        description: 'Complete unrestricted system access across all ERP and ISP operational modules.',
        isSystem: true,
        permissions: {
          '*': ['*'],
          company: ['view', 'edit', 'manage', 'settings'],
          users: ['view', 'create', 'edit', 'delete', 'export', 'manage', 'settings'],
          security: ['view', 'edit', 'manage', 'settings'],
          isp: ['view', 'create', 'edit', 'delete', 'manage', 'settings'],
          finance: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'manage'],
          billing: ['view', 'create', 'edit', 'delete', 'approve', 'export', 'manage'],
          inventory: ['view', 'create', 'edit', 'delete', 'manage'],
          hr: ['view', 'create', 'edit', 'delete', 'approve', 'manage'],
          system: ['view', 'manage', 'settings']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_admin',
        name: 'Admin',
        description: 'Full administrative access excluding root database destruction.',
        isSystem: true,
        permissions: {
          company: ['view', 'edit'],
          users: ['view', 'create', 'edit', 'export'],
          security: ['view', 'edit'],
          isp: ['view', 'create', 'edit', 'manage'],
          finance: ['view', 'create', 'edit', 'approve', 'export'],
          billing: ['view', 'create', 'edit', 'approve', 'export'],
          inventory: ['view', 'create', 'edit', 'manage'],
          hr: ['view', 'create', 'edit'],
          system: ['view']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_manager',
        name: 'Manager',
        description: 'Branch and operations supervisor with approval workflows.',
        isSystem: false,
        permissions: {
          users: ['view'],
          isp: ['view', 'edit'],
          finance: ['view', 'approve', 'export'],
          billing: ['view', 'create', 'approve', 'export'],
          inventory: ['view', 'edit', 'approve'],
          hr: ['view', 'approve']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_accounts',
        name: 'Accounts',
        description: 'Finance, billing, payment reconciliation, and invoice handling.',
        isSystem: false,
        permissions: {
          finance: ['view', 'create', 'edit', 'export'],
          billing: ['view', 'create', 'edit', 'approve', 'export']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_technician',
        name: 'Technician',
        description: 'Field engineer handling MikroTik, OLT, ONU, and fiber cable diagnostics.',
        isSystem: false,
        permissions: {
          isp: ['view', 'edit', 'manage'],
          inventory: ['view', 'create']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_support',
        name: 'Support',
        description: 'Customer care executive resolving ticketing and connection statuses.',
        isSystem: false,
        permissions: {
          isp: ['view'],
          billing: ['view']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_hr',
        name: 'HR',
        description: 'Human resources, attendance, designations, and payroll management.',
        isSystem: false,
        permissions: {
          hr: ['view', 'create', 'edit', 'delete', 'approve', 'export']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_inventory',
        name: 'Inventory Manager',
        description: 'Stockkeeper and warehouse supervisor for fiber ONUs, routers, and cables.',
        isSystem: false,
        permissions: {
          inventory: ['view', 'create', 'edit', 'delete', 'export', 'manage']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'role_viewer',
        name: 'Viewer',
        description: 'Read-only access across standard reports and analytics.',
        isSystem: false,
        permissions: {
          company: ['view'],
          users: ['view'],
          isp: ['view'],
          finance: ['view'],
          billing: ['view'],
          inventory: ['view']
        },
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    users: [
      {
        id: 'usr_admin',
        username: 'superadmin',
        fullName: 'Md. Tariqul Islam',
        email: 'uniquenetfaridpur@gmail.com',
        mobile: '+880 1711 998877',
        designation: 'Chief Technology Officer',
        department: 'Executive Board',
        branchId: 'br_hq',
        roleId: 'role_super_admin',
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: true,
        status: 'active',
        lastLogin: new Date().toISOString(),
        passwordHash: hashPassword('Admin@123456'),
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'usr_noc_lead',
        username: 'noc.lead',
        fullName: 'Tanvir Hossain',
        email: 'tanvir@apexbroadband.net',
        mobile: '+880 1812 334455',
        designation: 'Principal NOC Engineer',
        department: 'Network Operations',
        branchId: 'br_hq',
        roleId: 'role_admin',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: true,
        status: 'active',
        lastLogin: '2026-08-27T10:15:00.000Z',
        passwordHash: hashPassword('Pass@123456'),
        createdAt: '2026-01-10T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'usr_billing_mgr',
        username: 'billing.sarah',
        fullName: 'Sarah Nazneen',
        email: 'sarah.n@apexbroadband.net',
        mobile: '+880 1913 778899',
        designation: 'Senior Accounts Officer',
        department: 'Finance & Billing',
        branchId: 'br_uttara',
        roleId: 'role_accounts',
        avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: false,
        status: 'active',
        lastLogin: '2026-08-27T08:30:00.000Z',
        passwordHash: hashPassword('Pass@123456'),
        createdAt: '2026-02-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    sessions: [
      {
        id: 'sess_cur',
        userId: 'usr_admin',
        ipAddress: '103.145.112.45',
        device: 'MacBook Pro 16" M3 Max',
        browser: 'Chrome 128.0.6613.84',
        os: 'macOS Sonoma 14.6',
        location: 'Dhaka, Bangladesh',
        loginTime: new Date(Date.now() - 3600000 * 4).toISOString(),
        lastActiveTime: new Date().toISOString(),
        isCurrent: true,
        status: 'active'
      },
      {
        id: 'sess_faridpur_noc',
        userId: 'usr_admin',
        ipAddress: '103.189.24.12',
        device: 'Dell Precision 5820 NOC Workstation',
        browser: 'Firefox 129.0 Enterprise',
        os: 'Ubuntu Linux 24.04 LTS',
        location: 'Faridpur, Bangladesh',
        loginTime: new Date(Date.now() - 3600000 * 18).toISOString(),
        lastActiveTime: new Date(Date.now() - 1000 * 60 * 14).toISOString(),
        isCurrent: false,
        status: 'active'
      },
      {
        id: 'sess_mobile_iphone',
        userId: 'usr_admin',
        ipAddress: '103.145.112.98',
        device: 'iPhone 15 Pro Max (iOS App)',
        browser: 'Mobile Safari 17.5',
        os: 'iOS 17.5.1',
        location: 'Dhaka, Bangladesh',
        loginTime: new Date(Date.now() - 3600000 * 26).toISOString(),
        lastActiveTime: new Date(Date.now() - 1000 * 60 * 42).toISOString(),
        isCurrent: false,
        status: 'active'
      },
      {
        id: 'sess_ipad_tablet',
        userId: 'usr_admin',
        ipAddress: '103.170.88.5',
        device: 'iPad Pro 12.9" (Field Ops)',
        browser: 'Mobile Safari 17.4',
        os: 'iPadOS 17.4',
        location: 'Chittagong, Bangladesh',
        loginTime: new Date(Date.now() - 3600000 * 48).toISOString(),
        lastActiveTime: new Date(Date.now() - 3600000 * 3).toISOString(),
        isCurrent: false,
        status: 'active'
      },
      {
        id: 'sess_windows_laptop',
        userId: 'usr_admin',
        ipAddress: '103.204.60.21',
        device: 'Lenovo ThinkPad X1 Carbon Gen 11',
        browser: 'Microsoft Edge 127.0',
        os: 'Windows 11 Pro',
        location: 'Sylhet, Bangladesh',
        loginTime: new Date(Date.now() - 3600000 * 72).toISOString(),
        lastActiveTime: new Date(Date.now() - 3600000 * 12).toISOString(),
        isCurrent: false,
        status: 'active'
      }
    ],
    securitySettings: {
      twoFactorRequired: false,
      twoFactorMethod: 'app',
      minPasswordLength: 8,
      requireNumbers: true,
      requireSpecialChars: true,
      requireUppercase: true,
      passwordExpirationDays: 90,
      loginAttemptLimit: 5,
      lockoutDurationMinutes: 30,
      sessionTimeoutMinutes: 60,
      rememberMeDurationDays: 30,
      ipRestrictionEnabled: false,
      allowedIpRanges: ['103.145.112.0/24', '192.168.1.0/24', '10.0.0.0/8'],
      loginNotificationEnabled: true,
      suspiciousLoginAlert: true,
      updatedAt: new Date().toISOString(),
      updatedBy: 'Super Admin'
    },
    securityLogs: [
      {
        id: 'seclog_1',
        userId: 'usr_admin',
        username: 'superadmin',
        ipAddress: '103.145.112.45',
        device: 'MacBook Pro',
        browser: 'Chrome 128',
        os: 'macOS',
        location: 'Dhaka, Bangladesh',
        timestamp: new Date().toISOString(),
        status: 'success'
      },
      {
        id: 'seclog_2',
        userId: 'usr_noc_lead',
        username: 'noc.lead',
        ipAddress: '103.145.112.48',
        device: 'ThinkPad X1',
        browser: 'Firefox 129',
        os: 'Ubuntu 24.04',
        location: 'Dhaka, Bangladesh',
        timestamp: '2026-08-27T10:15:00.000Z',
        status: 'success'
      },
      {
        id: 'seclog_3',
        userId: 'unknown',
        username: 'root',
        ipAddress: '185.220.101.5',
        device: 'Unknown Client',
        browser: 'Python-requests',
        os: 'Linux',
        location: 'Frankfurt, Germany',
        timestamp: '2026-08-27T04:22:11.000Z',
        status: 'blocked',
        reason: 'Unauthorized brute force credential stuffing attempt blocked by WAF'
      }
    ],
    ispGeneral: {
      ispName: 'Apex GigaFiber Network',
      serviceType: 'FTTH',
      licenseNumber: 'BTRC/ISP/NAT-2021/8892',
      defaultPackageId: 'pkg_fiber_30',
      billingCycle: 'monthly_prepaid',
      gracePeriodDays: 3,
      installationCharge: 1500,
      connectionCharge: 500,
      defaultCustomerStatus: 'active',
      autoSuspendEnabled: true,
      autoSuspendDaysAfterDue: 3,
      autoReactivationEnabled: true,
      updatedAt: new Date().toISOString(),
      updatedBy: 'Super Admin'
    },
    ispPackages: [
      {
        id: 'pkg_fiber_20',
        packageName: 'Apex Starter 20 Mbps',
        packageCode: 'FIBER-20M',
        downloadSpeedMbps: 20,
        uploadSpeedMbps: 20,
        bandwidthAllocation: '20M/20M',
        price: 525,
        currency: 'BDT',
        billingCycle: 'Monthly',
        installationFee: 1000,
        activationFee: 0,
        vatPercentage: 5,
        totalWithVat: 551.25,
        burstEnabled: false,
        status: 'active',
        subscriberCount: 1420,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'pkg_fiber_30',
        packageName: 'Apex Streamer 30 Mbps',
        packageCode: 'FIBER-30M',
        downloadSpeedMbps: 30,
        uploadSpeedMbps: 30,
        bandwidthAllocation: '30M/30M',
        price: 800,
        currency: 'BDT',
        billingCycle: 'Monthly',
        installationFee: 1000,
        activationFee: 0,
        vatPercentage: 5,
        totalWithVat: 840,
        burstEnabled: true,
        status: 'active',
        subscriberCount: 3840,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'pkg_fiber_50',
        packageName: 'Apex Ultra 50 Mbps',
        packageCode: 'FIBER-50M',
        downloadSpeedMbps: 50,
        uploadSpeedMbps: 50,
        bandwidthAllocation: '50M/50M',
        price: 1200,
        currency: 'BDT',
        billingCycle: 'Monthly',
        installationFee: 500,
        activationFee: 0,
        vatPercentage: 5,
        totalWithVat: 1260,
        burstEnabled: true,
        status: 'active',
        subscriberCount: 2190,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'pkg_fiber_100',
        packageName: 'Apex GigaPro 100 Mbps',
        packageCode: 'FIBER-100M',
        downloadSpeedMbps: 100,
        uploadSpeedMbps: 100,
        bandwidthAllocation: '100M/100M',
        price: 2000,
        currency: 'BDT',
        billingCycle: 'Monthly',
        installationFee: 0,
        activationFee: 0,
        vatPercentage: 5,
        totalWithVat: 2100,
        burstEnabled: true,
        status: 'active',
        subscriberCount: 890,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    mikrotikServers: [
      {
        id: 'mk_core_01',
        routerName: 'CCR2004-16G-2S+ Core BGP',
        ipAddress: '103.145.112.1',
        apiPort: 8728,
        username: 'api_admin',
        passwordEncrypted: encryptSecret('MikroTikCoreSecret2026'),
        apiVersion: 'RouterOS v7',
        sslTls: true,
        connectionTimeoutSeconds: 5,
        status: 'online',
        lastPingMs: 2.4,
        lastChecked: new Date().toISOString(),
        cpuLoadPercentage: 18,
        activeSessions: 4120,
        branchId: 'br_hq',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'mk_dist_uttara',
        routerName: 'CCR1036-8G-2S+ Uttara Gateway',
        ipAddress: '103.145.112.5',
        apiPort: 8728,
        username: 'api_uttara',
        passwordEncrypted: encryptSecret('UttaraGatewayPass99'),
        apiVersion: 'RouterOS v7',
        sslTls: false,
        connectionTimeoutSeconds: 5,
        status: 'online',
        lastPingMs: 4.1,
        lastChecked: new Date().toISOString(),
        cpuLoadPercentage: 24,
        activeSessions: 2350,
        branchId: 'br_uttara',
        createdAt: '2026-02-15T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'mk_backup_01',
        routerName: 'RB4011iGS+ Hot Standby',
        ipAddress: '103.145.112.9',
        apiPort: 8728,
        username: 'api_standby',
        passwordEncrypted: encryptSecret('StandbyPass883'),
        apiVersion: 'RouterOS v7',
        sslTls: false,
        connectionTimeoutSeconds: 5,
        status: 'online',
        lastPingMs: 1.8,
        lastChecked: new Date().toISOString(),
        cpuLoadPercentage: 4,
        activeSessions: 0,
        branchId: 'br_hq',
        createdAt: '2026-03-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    radiusServers: [
      {
        id: 'rad_primary',
        serverName: 'FreeRADIUS Cluster Primary',
        host: '10.0.10.50',
        authPort: 1812,
        acctPort: 1813,
        secretEncrypted: encryptSecret('RadiusSharedSecret2026'),
        nasIdentifier: 'APEX-NAS-CORE',
        timeoutSeconds: 3,
        retryCount: 3,
        enabled: true,
        status: 'online',
        lastChecked: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ],
    oltDevices: [
      {
        id: 'olt_01',
        oltName: 'OLT-VSOL-GPON-01',
        vendor: 'VSOL',
        model: 'V1600G1 8-Port GPON',
        ipAddress: '192.168.10.10',
        snmpVersion: 'v2c',
        snmpCommunity: 'public_apex_snmp',
        snmpPort: 161,
        username: 'admin',
        passwordEncrypted: encryptSecret('VsolOltPassword2026'),
        location: 'Central Data Center Rack 4U',
        ponPortsCount: 8,
        activeOnuCount: 684,
        description: 'Primary GPON feeder for Central Motijheel commercial and residential zones.',
        status: 'online',
        lastPingMs: 1.2,
        lastChecked: new Date().toISOString(),
        createdAt: '2026-01-10T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'olt_02',
        oltName: 'OLT-HUAWEI-MA5608T',
        vendor: 'Huawei',
        model: 'SmartAX MA5608T 16-Port',
        ipAddress: '192.168.10.20',
        snmpVersion: 'v2c',
        snmpCommunity: 'huawei_snmp_comm',
        snmpPort: 161,
        username: 'huawei_snmp',
        passwordEncrypted: encryptSecret('HuaweiAdminSecret99'),
        location: 'Uttara Hub POP-2',
        ponPortsCount: 16,
        activeOnuCount: 1120,
        description: 'High-density residential FTTH distribution covering Sector 3 to Sector 9.',
        status: 'online',
        lastPingMs: 3.5,
        lastChecked: new Date().toISOString(),
        createdAt: '2026-02-20T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    onuSettings: {
      rxPowerMinDbm: -27.0,
      rxPowerMaxDbm: -8.0,
      txPowerMinDbm: 0.5,
      txPowerMaxDbm: 5.0,
      tempMaxCelsius: 70,
      maxDistanceKm: 20.0,
      offlineTimeoutMinutes: 15,
      autoDeregisterDays: 60,
      alarmRules: {
        losAlarm: true,
        dyingGaspAlarm: true,
        highRxPowerAlarm: true,
        lowRxPowerAlarm: true,
        highTemperatureAlarm: true
      },
      updatedAt: new Date().toISOString(),
      updatedBy: 'Super Admin'
    },
    ipPools: [
      {
        id: 'pool_pppoe_01',
        poolName: 'PPPoE-Public-Pool-1',
        startIp: '103.145.112.50',
        endIp: '103.145.112.254',
        gateway: '103.145.112.1',
        subnetMask: '255.255.255.0',
        dns1: '8.8.8.8',
        dns2: '1.1.1.1',
        vlanId: 'vl_100',
        routerId: 'mk_core_01',
        totalIps: 205,
        usedIps: 184,
        reservedIps: 5,
        status: 'active',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'pool_cgnat_01',
        poolName: 'CGNAT-Private-100.64',
        startIp: '100.64.10.1',
        endIp: '100.64.13.254',
        gateway: '100.64.10.1',
        subnetMask: '255.255.252.0',
        dns1: '103.145.112.1',
        dns2: '8.8.4.4',
        vlanId: 'vl_200',
        routerId: 'mk_core_01',
        totalIps: 1022,
        usedIps: 840,
        reservedIps: 20,
        status: 'active',
        createdAt: '2026-01-10T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    vlans: [
      {
        id: 'vl_100',
        vlanId: 100,
        vlanName: 'VLAN_PPPoE_Clients',
        description: 'Aggregated PPPoE client traffic from OLT PON links',
        interfaceName: 'sfp-sfpplus1',
        routerId: 'mk_core_01',
        tagged: true,
        status: 'active',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'vl_200',
        vlanId: 200,
        vlanName: 'VLAN_MGMT_OLT',
        description: 'Out-of-band management subnet for OLTs and managed switches',
        interfaceName: 'ether2',
        routerId: 'mk_core_01',
        tagged: true,
        status: 'active',
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'vl_300',
        vlanId: 300,
        vlanName: 'VLAN_CORPORATE_DEDICATED',
        description: 'High priority static IP enterprise customer trunk',
        interfaceName: 'sfp-sfpplus2',
        routerId: 'mk_core_01',
        tagged: true,
        status: 'active',
        createdAt: '2026-01-15T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    bandwidthProfiles: [
      {
        id: 'bw_def_30m',
        profileName: 'Standard 30M Burst Policy',
        downloadLimit: '30M',
        uploadLimit: '30M',
        burstDownloadLimit: '45M',
        burstUploadLimit: '45M',
        burstThresholdDownload: '25M',
        burstThresholdUpload: '25M',
        burstTimeSeconds: 16,
        queueType: 'PCQ',
        priority: 8,
        isDefault: true,
        updatedAt: new Date().toISOString()
      },
      {
        id: 'bw_corp_100m',
        profileName: 'Corporate Dedicated QoS Priority',
        downloadLimit: '100M',
        uploadLimit: '100M',
        burstDownloadLimit: '150M',
        burstUploadLimit: '150M',
        burstThresholdDownload: '90M',
        burstThresholdUpload: '90M',
        burstTimeSeconds: 30,
        queueType: 'PCQ',
        priority: 1,
        isDefault: false,
        updatedAt: new Date().toISOString()
      }
    ],
    networkMonitoring: {
      monitoringIntervalSeconds: 60,
      pingTimeoutMs: 1500,
      retryCount: 3,
      offlineThresholdMinutes: 5,
      cpuThresholdPercent: 85,
      memoryThresholdPercent: 90,
      interfaceTrafficThresholdMbps: 950,
      onuOfflineThresholdCount: 10,
      ponAlarmThresholdCount: 1,
      monitoredDevices: {
        mikrotik: true,
        olt: true,
        onu: true,
        pon: true,
        server: true,
        gateway: true
      },
      updatedAt: new Date().toISOString()
    },
    finance: {
      baseCurrency: 'BDT',
      currencySymbol: '৳',
      fiscalYear: '2026-2027',
      defaultTaxRate: 0,
      defaultVatRate: 5,
      taxInclusivePricing: true,
      accountingPeriod: 'Monthly',
      paymentMethods: [
        { id: 'pm_cash', code: 'CASH', name: 'Cash Counter Collection', type: 'cash', chargePercent: 0, enabled: true },
        { id: 'pm_bkash', code: 'BKASH', name: 'bKash Merchant PGW', type: 'mfs', chargePercent: 1.5, enabled: true, accountNumber: '01711000000' },
        { id: 'pm_nagad', code: 'NAGAD', name: 'Nagad Direct Pay', type: 'mfs', chargePercent: 1.2, enabled: true, accountNumber: '01811000000' },
        { id: 'pm_rocket', code: 'ROCKET', name: 'Rocket DBBL', type: 'mfs', chargePercent: 1.5, enabled: true, accountNumber: '019110000001' },
        { id: 'pm_bank', code: 'BANK_DBBL', name: 'Dutch-Bangla Bank Transfer', type: 'bank', chargePercent: 0, enabled: true },
        { id: 'pm_card', code: 'CARD_SSL', name: 'SSLCommerz Visa/Mastercard', type: 'gateway', chargePercent: 2.0, enabled: true }
      ],
      bankAccounts: [
        {
          id: 'ba_01',
          bankName: 'Dutch-Bangla Bank PLC',
          accountNumber: '118.110.45892',
          accountTitle: 'Apex Broadband & Fiber Tech Ltd.',
          branchName: 'Motijheel Corporate Branch',
          routingNumber: '090271829',
          isActive: true
        },
        {
          id: 'ba_02',
          bankName: 'BRAC Bank PLC',
          accountNumber: '1501204899201001',
          accountTitle: 'Apex Broadband Billing Collection',
          branchName: 'Gulshan 1 Branch',
          routingNumber: '060261944',
          isActive: true
        }
      ],
      expenseCategories: [
        'Fiber Cable & Optical Accessories',
        'Upstream Bandwidth (IIG/ITC)',
        'Server & POP Electricity',
        'Staff Salary & Allowances',
        'Office Rent & Utilities',
        'Vehicle Fuel & Maintenance',
        'BTRC License & Regulatory Fees',
        'Marketing & Promotional Campaigns'
      ],
      incomeCategories: [
        'Retail Broadband Subscription',
        'Corporate Dedicated Internet',
        'Installation & Reconnection Fees',
        'Optical Router / ONU Sales',
        'Public Static IP Charges',
        'Dark Fiber Core Lease'
      ],
      updatedAt: new Date().toISOString()
    },
    invoice: {
      invoicePrefix: 'INV',
      invoiceNumberFormat: 'INV-YYYY-XXXXXX',
      startingInvoiceNumber: 100001,
      currentInvoiceSequence: 104820,
      receiptPrefix: 'REC',
      customerIdPrefix: 'CUS',
      dueDays: 7,
      gracePeriodDays: 3,
      lateFeeAmount: 50,
      lateFeeType: 'fixed',
      autoInvoiceGeneration: true,
      autoInvoiceDaysBeforeMonth: 3,
      autoReminderEnabled: true,
      autoReminderDaysBeforeDue: 2,
      autoSuspendEnabled: true,
      autoReactivationOnPayment: true,
      invoiceNotes: 'Please pay your monthly bill before the 7th to avoid automatic service suspension. Use your Customer ID for bKash auto payment.',
      updatedAt: new Date().toISOString()
    },
    inventory: {
      warehouses: [
        {
          id: 'wh_main',
          code: 'WH-CENTRAL',
          name: 'Central Equipment Depot',
          location: 'Motijheel HQ Basement B1',
          managerName: 'Imtiaz Ahmed',
          branchId: 'br_hq',
          isDefault: true,
          status: 'active'
        },
        {
          id: 'wh_uttara',
          code: 'WH-UTTARA',
          name: 'Uttara Fiber Spares Store',
          location: 'Uttara Sector 7 Hub',
          managerName: 'Zahid Khan',
          branchId: 'br_uttara',
          isDefault: false,
          status: 'active'
        }
      ],
      productCategories: [
        'GPON / EPON ONU & ONT',
        'Dual-Band Wi-Fi Routers',
        'Fiber Optic Patch Cords & Pigtails',
        'TJ Boxes & Fiber Joint Enclosures',
        'Drop Cable & Armored Fiber Cores',
        'Cat6 UTP Networking Cables',
        'Media Converters & SFP Transceivers',
        'Fusion Splicers & OTDR Toolkits'
      ],
      units: ['Pcs', 'Box', 'Meter', 'Roll', 'Set', 'Packet'],
      skuFormat: 'CAT-ID-XXXX',
      lowStockThreshold: 15,
      allowNegativeStock: false,
      enableSerialTracking: true,
      enableWarrantyTracking: true,
      autoAdjustmentApproval: false,
      updatedAt: new Date().toISOString()
    },
    hr: {
      employeeIdFormat: 'EMP-XXXX',
      departments: [
        { id: 'dep_eng', code: 'ENG', name: 'Network Engineering & NOC', managerName: 'Tanvir Hossain', staffCount: 14 },
        { id: 'dep_field', code: 'FLD', name: 'Field Splicing & Optical Lines', managerName: 'Kawsar Mahmud', staffCount: 22 },
        { id: 'dep_billing', code: 'ACC', name: 'Billing, Accounts & Finance', managerName: 'Sarah Nazneen', staffCount: 6 },
        { id: 'dep_support', code: 'CS', name: 'Customer Care & Helpdesk', managerName: 'Momena Begum', staffCount: 12 },
        { id: 'dep_mgmt', code: 'EXE', name: 'Executive Administration & HR', managerName: 'Md. Tariqul Islam', staffCount: 4 }
      ],
      designations: [
        { id: 'des_noc', title: 'Senior NOC Engineer', departmentId: 'dep_eng', level: 'L3' },
        { id: 'des_lineman', title: 'Fiber Optic Splicing Technician', departmentId: 'dep_field', level: 'L1' },
        { id: 'des_acc_exec', title: 'Billing Reconciliation Officer', departmentId: 'dep_billing', level: 'L2' },
        { id: 'des_helpdesk', title: 'Tier-1 Technical Support Executive', departmentId: 'dep_support', level: 'L1' }
      ],
      standardWorkingHoursPerDay: 8,
      workingDaysPerWeek: 6,
      weeklyHolidays: ['Friday'],
      leaveTypes: [
        { name: 'Casual Leave', daysPerYear: 14, isPaid: true },
        { name: 'Medical / Sick Leave', daysPerYear: 14, isPaid: true },
        { name: 'Earned Annual Leave', daysPerYear: 15, isPaid: true },
        { name: 'Maternity / Paternity', daysPerYear: 90, isPaid: true }
      ],
      overtimeRateMultiplier: 1.5,
      payrollCycle: 'monthly_1st',
      providentFundPercent: 5,
      taxDeductionEnabled: true,
      updatedAt: new Date().toISOString()
    },
    notifications: {
      channels: {
        sms: true,
        email: true,
        telegram: true,
        push: true,
        inApp: true
      },
      events: [
        { id: 'evt_new_cust', eventKey: 'NEW_CUSTOMER', name: 'New Customer Registered', category: 'customer', smsEnabled: true, emailEnabled: true, telegramEnabled: false, pushEnabled: true, inAppEnabled: true, description: 'Sent when a new subscriber account is provisioned.' },
        { id: 'evt_pay_rec', eventKey: 'PAYMENT_RECEIVED', name: 'Payment Received Confirmation', category: 'billing', smsEnabled: true, emailEnabled: true, telegramEnabled: true, pushEnabled: true, inAppEnabled: true, description: 'Sent instantly upon successful bKash/Nagad/Cash invoice settlement.' },
        { id: 'evt_inv_gen', eventKey: 'INVOICE_GENERATED', name: 'Monthly Invoice Generated', category: 'billing', smsEnabled: true, emailEnabled: true, telegramEnabled: false, pushEnabled: true, inAppEnabled: true, description: 'Dispatched at the start of each billing cycle with payable amount.' },
        { id: 'evt_inv_due', eventKey: 'INVOICE_DUE_REMINDER', name: 'Invoice Due Reminder', category: 'billing', smsEnabled: true, emailEnabled: false, telegramEnabled: false, pushEnabled: true, inAppEnabled: true, description: 'Sent 2 days prior to the grace deadline.' },
        { id: 'evt_srv_susp', eventKey: 'SERVICE_SUSPENDED', name: 'Service Suspended Warning', category: 'customer', smsEnabled: true, emailEnabled: true, telegramEnabled: false, pushEnabled: true, inAppEnabled: true, description: 'Dispatched when line is suspended for overdue payment.' },
        { id: 'evt_srv_react', eventKey: 'SERVICE_REACTIVATED', name: 'Service Reactivated Notice', category: 'customer', smsEnabled: true, emailEnabled: false, telegramEnabled: false, pushEnabled: true, inAppEnabled: true, description: 'Dispatched once payment is credited and MikroTik unblocks user.' },
        { id: 'evt_mk_down', eventKey: 'MIKROTIK_DOWN', name: 'MikroTik Gateway Down Alarm', category: 'network', smsEnabled: true, emailEnabled: true, telegramEnabled: true, pushEnabled: true, inAppEnabled: true, description: 'High-priority NOC alert when BGP or Core router fails ping.' },
        { id: 'evt_olt_down', eventKey: 'OLT_DOWN', name: 'OLT Device Down Alarm', category: 'network', smsEnabled: true, emailEnabled: true, telegramEnabled: true, pushEnabled: true, inAppEnabled: true, description: 'High-priority alert when an OLT feeder goes unreachable.' },
        { id: 'evt_onu_off', eventKey: 'ONU_OFFLINE_SPIKE', name: 'High ONU Offline Threshold', category: 'network', smsEnabled: false, emailEnabled: false, telegramEnabled: true, pushEnabled: true, inAppEnabled: true, description: 'Triggered when >10 ONUs go dark on a single PON port (fiber cut).' },
        { id: 'evt_pon_alarm', eventKey: 'PON_ALARM', name: 'PON Optical Laser Degraded', category: 'network', smsEnabled: false, emailEnabled: true, telegramEnabled: true, pushEnabled: true, inAppEnabled: true, description: 'Optical high/low power warning on transmitter.' },
        { id: 'evt_bk_fail', eventKey: 'BACKUP_FAILED', name: 'Automated Backup Failed', category: 'system', smsEnabled: false, emailEnabled: true, telegramEnabled: true, pushEnabled: true, inAppEnabled: true, description: 'Alert to SysAdmin if night DB snapshot fails checksum.' },
        { id: 'evt_sec_alert', eventKey: 'SECURITY_ALERT', name: 'Suspicious Security Alert', category: 'security', smsEnabled: true, emailEnabled: true, telegramEnabled: true, pushEnabled: true, inAppEnabled: true, description: 'Alert triggered on multiple failed root logins or blocked IPs.' }
      ],
      updatedAt: new Date().toISOString()
    },
    sms: {
      provider: 'Greenweb',
      apiUrl: 'https://api.greenweb.com.bd/api.php',
      apiKeyEncrypted: encryptSecret('GW_SMS_API_KEY_8492049281'),
      username: 'apex_sms_user',
      senderId: 'APEX FIBER',
      balanceCheckUrl: 'https://api.greenweb.com.bd/grebSMS/chkBal',
      status: 'configured',
      currentBalance: 4280.50,
      currency: 'BDT',
      templates: [
        { id: 'sms_tmpl_1', key: 'BILL_ALERT', name: 'Monthly Bill Alert', template: 'Dear {{customer_name}}, your Apex Fiber bill for {{month}} is ৳{{amount}}. Pay by {{due_date}} via bKash to avoid disconnection. Thank you.' },
        { id: 'sms_tmpl_2', key: 'PAY_CONFIRM', name: 'Payment Received', template: 'Dear {{customer_name}}, received ৳{{amount}} for Inv #{{invoice_no}}. TransID: {{trans_id}}. Thank you for staying with Apex Fiber.' },
        { id: 'sms_tmpl_3', key: 'SUSP_ALERT', name: 'Service Suspended', template: 'Dear {{customer_name}}, your internet line (ID: {{customer_id}}) is temporarily suspended due to overdue bill. Please pay ৳{{amount}} to resume.' }
      ],
      updatedAt: new Date().toISOString()
    },
    smtp: {
      host: 'smtp.sendgrid.net',
      port: 587,
      username: 'apikey',
      passwordEncrypted: encryptSecret('SG.8492049281.SecretKeyHereSendgrid2026'),
      encryption: 'tls',
      senderName: 'Apex Broadband Cloud Billing',
      senderEmail: 'no-reply@apexbroadband.net',
      replyToEmail: 'support@apexbroadband.net',
      status: 'configured',
      lastTested: new Date().toISOString(),
      templates: [
        { id: 'em_tmpl_1', key: 'INVOICE_EMAIL', subject: 'Apex Broadband - Invoice #{{invoice_no}} for {{month}}', bodyHtml: '<h2>Dear {{customer_name}},</h2><p>Your monthly high-speed fiber internet invoice is ready for payment.</p><p><b>Amount Due:</b> ৳{{amount}}<br/><b>Due Date:</b> {{due_date}}</p>' },
        { id: 'em_tmpl_2', key: 'RECEIPT_EMAIL', subject: 'Payment Receipt: Inv #{{invoice_no}} - Apex Broadband', bodyHtml: '<h2>Payment Confirmation</h2><p>We have successfully processed your payment of ৳{{amount}} via {{payment_method}}.</p>' }
      ],
      updatedAt: new Date().toISOString()
    },
    telegram: {
      botTokenEncrypted: encryptSecret('7182938491:AAH8294jfk_demo_telegram_bot_token_secret'),
      botUsername: '@ApexNocAlertBot',
      chatId: '-1001892048192',
      groupChatId: '-1001892048192',
      enabled: true,
      alertSeverityLevels: {
        info: true,
        warning: true,
        critical: true
      },
      format: 'markdown',
      status: 'connected',
      lastTested: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    automation: [
      {
        id: 'auto_inv_gen',
        name: 'Automated Monthly Bill Generation',
        triggerEvent: 'SCHEDULE_CRON_1ST_OF_MONTH',
        actionType: 'GENERATE_INVOICES_ALL_ACTIVE_CUSTOMERS',
        schedule: '0 0 1 * * (1st day of month at 00:00)',
        conditions: [{ field: 'customer.status', operator: 'equals', value: 'active' }],
        enabled: true,
        lastRun: '2026-08-01T00:00:00.000Z',
        executionCount: 148,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'auto_suspend',
        name: 'Auto Suspend Overdue Subscriptions',
        triggerEvent: 'DAILY_BILLING_CHECK',
        actionType: 'SUSPEND_CUSTOMER_MIKROTIK_AND_DATABASE',
        schedule: '0 2 * * * (Daily at 02:00 AM)',
        conditions: [{ field: 'invoice.days_overdue', operator: 'greater_than', value: '3' }],
        enabled: true,
        lastRun: '2026-08-27T02:00:00.000Z',
        executionCount: 239,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'auto_reactivate',
        name: 'Instant Reactivation on Full Settlement',
        triggerEvent: 'PAYMENT_CONFIRMED_HOOK',
        actionType: 'UNBLOCK_MIKROTIK_RADIUS_QUEUE',
        schedule: 'Real-time Event Hook',
        conditions: [{ field: 'customer.outstanding_balance', operator: 'equals', value: '0' }],
        enabled: true,
        lastRun: '2026-08-27T11:42:00.000Z',
        executionCount: 892,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'auto_db_backup',
        name: 'Nightly Cloud Snapshot & Checksum',
        triggerEvent: 'SCHEDULE_CRON_NIGHTLY',
        actionType: 'CREATE_ENCRYPTED_DB_ARCHIVE',
        schedule: '0 3 * * * (Daily at 03:00 AM)',
        conditions: [],
        enabled: true,
        lastRun: '2026-08-27T03:00:00.000Z',
        executionCount: 239,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    appearance: {
      themeMode: 'light',
      primaryColor: '#2563eb', // Blue-600 enterprise color
      sidebarStyle: 'full',
      dashboardLayout: 'standard',
      loginScreenStyle: 'modern-split',
      companyLogoOnHeader: true,
      compactTables: false,
      updatedAt: new Date().toISOString()
    },
    localization: {
      language: 'English (US)',
      currencyCode: 'BDT',
      currencySymbol: '৳',
      timezone: 'Asia/Dhaka',
      dateFormat: 'DD/MM/YYYY',
      timeFormat: '12h',
      numberFormat: '12,34,567.89',
      decimalPlaces: 2,
      firstDayOfWeek: 'saturday',
      updatedAt: new Date().toISOString()
    },
    integrations: [
      {
        id: 'int_mikrotik',
        name: 'MikroTik RouterOS API',
        category: 'network',
        description: 'Direct API connection for bandwidth queue management, PPPoE secrets, and live traffic telemetry.',
        iconName: 'Router',
        status: 'connected',
        config: { router_count: '3', version: 'v7.14' },
        lastSynced: '2026-08-27T12:00:00.000Z',
        isAvailable: true
      },
      {
        id: 'int_radius',
        name: 'FreeRADIUS AAA Engine',
        category: 'network',
        description: 'Authentication and accounting server for high-capacity subscriber session authorization.',
        iconName: 'Server',
        status: 'connected',
        config: { cluster_mode: 'active-standby' },
        lastSynced: '2026-08-27T12:30:00.000Z',
        isAvailable: true
      },
      {
        id: 'int_olt_snmp',
        name: 'OLT SNMP Telemetry Poller',
        category: 'network',
        description: 'Real-time optical RX/TX power and ONU status scraper supporting VSOL, Huawei, and ZTE.',
        iconName: 'Radio',
        status: 'connected',
        config: { poll_interval: '60s' },
        lastSynced: '2026-08-27T13:00:00.000Z',
        isAvailable: true
      },
      {
        id: 'int_bkash_pgw',
        name: 'bKash Merchant Payment Gateway',
        category: 'payment',
        description: 'Automated tokenized checkout and real-time IPN webhook for instant subscriber bill settlement.',
        iconName: 'CreditCard',
        status: 'connected',
        config: { mode: 'sandbox_to_production' },
        lastSynced: '2026-08-27T11:42:00.000Z',
        isAvailable: true
      },
      {
        id: 'int_nagad_pgw',
        name: 'Nagad Direct Payment API',
        category: 'payment',
        description: 'Postal MFS digital checkout gateway for rapid consumer payments.',
        iconName: 'CreditCard',
        status: 'connected',
        config: { merchant_id: 'NGD_84920' },
        lastSynced: '2026-08-27T09:15:00.000Z',
        isAvailable: true
      },
      {
        id: 'int_greenweb_sms',
        name: 'Greenweb SMS Gateway',
        category: 'messaging',
        description: 'High-throughput transactional masking SMS API for billing and security OTP alerts.',
        iconName: 'MessageSquare',
        status: 'connected',
        config: { balance: '4280 BDT' },
        lastSynced: '2026-08-27T12:00:00.000Z',
        isAvailable: true
      },
      {
        id: 'int_telegram_bot',
        name: 'Telegram NOC Emergency Bot',
        category: 'messaging',
        description: 'Instant push alerts for fiber cut alarms, OLT power outages, and BGP down notifications.',
        iconName: 'Send',
        status: 'connected',
        config: { target_group: 'NOC Engineers' },
        lastSynced: '2026-08-27T13:10:00.000Z',
        isAvailable: true
      },
      {
        id: 'int_sendgrid_smtp',
        name: 'SendGrid Email Delivery Engine',
        category: 'messaging',
        description: 'Cloud SMTP for transactional PDF invoice attachments and staff password resets.',
        iconName: 'Mail',
        status: 'connected',
        config: { verified_domain: 'apexbroadband.net' },
        lastSynced: '2026-08-27T10:00:00.000Z',
        isAvailable: true
      }
    ],
    apiKeys: [
      {
        id: 'key_prod_mobile',
        name: 'Subscriber Mobile App API',
        keyPrefix: 'erp_prod_m...',
        keyEncrypted: encryptSecret('erp_prod_mob_849201948293819283918239'),
        permissions: ['customer.read', 'billing.read', 'tickets.create'],
        ipRestrictions: [],
        expiresAt: '2027-01-01T00:00:00.000Z',
        lastUsedAt: '2026-08-27T13:05:00.000Z',
        status: 'active',
        createdAt: '2026-01-01T00:00:00.000Z',
        createdBy: 'Super Admin'
      },
      {
        id: 'key_bkash_webhook',
        name: 'bKash IPN Verification Key',
        keyPrefix: 'erp_bkash_...',
        keyEncrypted: encryptSecret('erp_bkash_ipn_992019482910394819283918'),
        permissions: ['billing.approve', 'finance.create'],
        ipRestrictions: ['103.145.112.0/24'],
        expiresAt: null,
        lastUsedAt: '2026-08-27T11:42:00.000Z',
        status: 'active',
        createdAt: '2026-01-15T00:00:00.000Z',
        createdBy: 'Super Admin'
      }
    ],
    webhooks: [
      {
        id: 'whk_crm_sync',
        name: 'Enterprise CRM Sync Webhook',
        endpointUrl: 'https://crm.apexbroadband.net/api/v1/erp-sync',
        secretMasked: 'whsec_••••••••4892',
        secretEncrypted: encryptSecret('whsec_849281940182948291034892'),
        events: ['customer.created', 'payment.received', 'service.status_changed'],
        retryPolicy: 'exponential_3',
        status: 'active',
        lastDeliveryStatus: '200 OK',
        lastDeliveryTime: '2026-08-27T11:42:15.000Z',
        failureCount: 0,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      },
      {
        id: 'whk_slack_noc',
        name: 'NOC Slack Room Dispatcher',
        endpointUrl: 'https://hooks.slack.com/services/T00/B00/XXXXX',
        secretMasked: 'whsec_••••••••9102',
        secretEncrypted: encryptSecret('whsec_771829401928374829109102'),
        events: ['network.device_down', 'network.pon_alarm'],
        retryPolicy: 'immediate',
        status: 'active',
        lastDeliveryStatus: '200 OK',
        lastDeliveryTime: '2026-08-27T04:22:11.000Z',
        failureCount: 0,
        createdAt: '2026-02-01T00:00:00.000Z',
        updatedAt: new Date().toISOString()
      }
    ],
    auditLogs: [
      {
        id: 'aud_1',
        userId: 'usr_admin',
        userName: 'Md. Tariqul Islam',
        userRole: 'Super Admin',
        action: 'UPDATE_COMPANY_SETTINGS',
        module: 'Company Settings',
        recordId: 'comp_001',
        recordTitle: 'Apex Broadband & Fiber Tech Ltd.',
        oldValue: { phone: '+880 2 9568000' },
        newValue: { phone: '+880 2 9568900' },
        ipAddress: '103.145.112.45',
        device: 'MacBook Pro / Chrome 128',
        timestamp: '2026-08-27T10:30:00.000Z',
        status: 'success'
      },
      {
        id: 'aud_2',
        userId: 'usr_admin',
        userName: 'Md. Tariqul Islam',
        userRole: 'Super Admin',
        action: 'UPDATE_ISP_PACKAGE',
        module: 'ISP Packages',
        recordId: 'pkg_fiber_30',
        recordTitle: 'Apex Streamer 30 Mbps',
        oldValue: { price: 750, burstEnabled: false },
        newValue: { price: 800, burstEnabled: true },
        ipAddress: '103.145.112.45',
        device: 'MacBook Pro / Chrome 128',
        timestamp: '2026-08-27T09:14:22.000Z',
        status: 'success'
      },
      {
        id: 'aud_3',
        userId: 'usr_noc_lead',
        userName: 'Tanvir Hossain',
        userRole: 'Admin',
        action: 'ADD_MIKROTIK_ROUTER',
        module: 'MikroTik Configuration',
        recordId: 'mk_backup_01',
        recordTitle: 'RB4011iGS+ Hot Standby',
        oldValue: null,
        newValue: { ipAddress: '103.145.112.9', status: 'online' },
        ipAddress: '103.145.112.48',
        device: 'ThinkPad / Firefox 129',
        timestamp: '2026-08-27T08:00:15.000Z',
        status: 'success'
      }
    ],
    backupSettings: {
      autoBackupEnabled: true,
      schedule: 'daily_midnight',
      retentionDays: 30,
      storageLocation: 's3_cloud',
      includeAuditLogs: true,
      includeCustomerFiles: true,
      encryptionPasswordProtected: true,
      lastBackupTime: '2026-08-27T03:00:00.000Z',
      nextScheduledBackup: '2026-08-28T03:00:00.000Z',
      history: [
        {
          id: 'bk_snap_20260827',
          fileName: 'erp_db_backup_20260827_030000.enc.tar.gz',
          sizeBytes: 48920140,
          sizeFormatted: '46.65 MB',
          type: 'scheduled',
          location: 's3_cloud',
          status: 'completed',
          createdAt: '2026-08-27T03:00:00.000Z',
          createdBy: 'System Automation Engine',
          checksum: 'sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
        },
        {
          id: 'bk_snap_20260826',
          fileName: 'erp_db_backup_20260826_030000.enc.tar.gz',
          sizeBytes: 48420100,
          sizeFormatted: '46.17 MB',
          type: 'scheduled',
          location: 's3_cloud',
          status: 'completed',
          createdAt: '2026-08-26T03:00:00.000Z',
          createdBy: 'System Automation Engine',
          checksum: 'sha256:a182903849182390192839182938491829384918293849182938491829384918'
        }
      ],
      updatedAt: new Date().toISOString()
    },
    systemMaintenance: {
      maintenanceMode: false,
      maintenanceMessage: 'System is temporarily offline for scheduled core database optimization. We will return shortly.',
      allowedIps: ['103.145.112.45', '127.0.0.1'],
      cacheLastCleared: '2026-08-27T06:00:00.000Z',
      sessionsLastCleared: '2026-08-20T00:00:00.000Z',
      indexLastRebuilt: '2026-08-27T03:05:00.000Z'
    }
  };
}

class DatabaseManager {
  private db: ErpDatabase;

  constructor() {
    this.ensureDataDir();
    this.db = this.loadDatabase();
  }

  private ensureDataDir() {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadDatabase(): ErpDatabase {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        const parsed = JSON.parse(raw);
        // Merge with initial db schema to ensure forward compatibility
        const initial = createInitialDatabase();
        return { ...initial, ...parsed };
      }
    } catch (e) {
      console.error('Error loading database file, re-initializing with seed data:', e);
    }
    const initial = createInitialDatabase();
    this.saveDatabase(initial);
    return initial;
  }

  public saveDatabase(dataToSave?: ErpDatabase) {
    try {
      this.ensureDataDir();
      const payload = dataToSave || this.db;
      // Atomic write using temporary file
      const tempFile = `${DB_FILE}.${Date.now()}.tmp`;
      fs.writeFileSync(tempFile, JSON.stringify(payload, null, 2), 'utf-8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (err) {
      console.error('CRITICAL: Failed to persist database to disk:', err);
    }
  }

  public get<K extends keyof ErpDatabase>(key: K): ErpDatabase[K] {
    return this.db[key];
  }

  public set<K extends keyof ErpDatabase>(key: K, value: ErpDatabase[K], user = 'Super Admin', ip = '127.0.0.1') {
    const oldValue = this.db[key];
    this.db[key] = value;
    this.saveDatabase();
    return this.db[key];
  }

  public logAudit(logData: Omit<AuditLog, 'id' | 'timestamp'>) {
    const log: AuditLog = {
      ...logData,
      id: generateId('aud'),
      timestamp: new Date().toISOString()
    };
    this.db.auditLogs.unshift(log);
    // Keep last 1000 logs
    if (this.db.auditLogs.length > 1000) {
      this.db.auditLogs = this.db.auditLogs.slice(0, 1000);
    }
    this.saveDatabase();
    return log;
  }

  public logSecurity(secData: Omit<SecurityActivityLog, 'id' | 'timestamp'>) {
    const log: SecurityActivityLog = {
      ...secData,
      id: generateId('sec'),
      timestamp: new Date().toISOString()
    };
    this.db.securityLogs.unshift(log);
    if (this.db.securityLogs.length > 500) {
      this.db.securityLogs = this.db.securityLogs.slice(0, 500);
    }
    this.saveDatabase();
    return log;
  }

  public getFullSnapshot(): ErpDatabase {
    return JSON.parse(JSON.stringify(this.db));
  }

  public restoreSnapshot(data: ErpDatabase, restoredBy: string) {
    this.db = { ...createInitialDatabase(), ...data };
    this.logAudit({
      userId: 'usr_admin',
      userName: restoredBy,
      userRole: 'Super Admin',
      action: 'DATABASE_RESTORE',
      module: 'Backup & Restore',
      recordId: 'system_db',
      recordTitle: 'Full Database Restore',
      oldValue: 'Pre-restore state',
      newValue: 'Restored snapshot data',
      ipAddress: '127.0.0.1',
      device: 'Admin Console',
      status: 'warning'
    });
    this.saveDatabase();
    return true;
  }
}

export const dbManager = new DatabaseManager();
