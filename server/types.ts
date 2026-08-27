export interface CompanySettings {
  id: string;
  companyName: string;
  legalName: string;
  logoUrl: string;
  faviconUrl: string;
  address: string;
  city: string;
  country: string;
  postalCode: string;
  phone: string;
  mobile: string;
  email: string;
  website: string;
  taxId: string;
  vatNumber: string;
  businessRegNumber: string;
  currency: string;
  timezone: string;
  fiscalYearStart: string;
  invoiceFooter: string;
  receiptFooter: string;
  updatedAt: string;
  updatedBy: string;
}

export interface UserSession {
  id: string;
  userId: string;
  ipAddress: string;
  device: string;
  browser: string;
  os: string;
  location: string;
  loginTime: string;
  lastActiveTime: string;
  isCurrent: boolean;
  status: 'active' | 'terminated';
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  mobile: string;
  designation: string;
  department: string;
  branchId: string;
  roleId: string;
  avatarUrl: string;
  twoFactorEnabled: boolean;
  status: 'active' | 'inactive' | 'suspended';
  lastLogin: string;
  createdAt: string;
  updatedAt: string;
  passwordHash?: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissions: { [module: string]: string[] }; // e.g. { customers: ['view', 'create', 'edit', 'delete'] }
  createdAt: string;
  updatedAt: string;
}

export interface SecuritySettings {
  twoFactorRequired: boolean;
  twoFactorMethod: 'app' | 'sms' | 'email';
  minPasswordLength: number;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  requireUppercase: boolean;
  passwordExpirationDays: number;
  loginAttemptLimit: number;
  lockoutDurationMinutes: number;
  sessionTimeoutMinutes: number;
  rememberMeDurationDays: number;
  ipRestrictionEnabled: boolean;
  allowedIpRanges: string[];
  loginNotificationEnabled: boolean;
  suspiciousLoginAlert: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface SecurityActivityLog {
  id: string;
  userId: string;
  username: string;
  ipAddress: string;
  device: string;
  browser: string;
  os: string;
  location: string;
  timestamp: string;
  status: 'success' | 'failed' | 'blocked' | 'suspicious';
  reason?: string;
}

export interface Branch {
  id: string;
  branchCode: string;
  branchName: string;
  address: string;
  phone: string;
  email: string;
  managerName: string;
  managerUserId?: string;
  status: 'active' | 'inactive';
  isHeadquarter: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface IspGeneralSettings {
  ispName: string;
  serviceType: 'FTTH' | 'Broadband' | 'Wireless' | 'Dedicated';
  licenseNumber: string;
  defaultPackageId: string;
  billingCycle: 'monthly_prepaid' | 'monthly_postpaid' | 'calendar_month' | 'daily';
  gracePeriodDays: number;
  installationCharge: number;
  connectionCharge: number;
  defaultCustomerStatus: 'active' | 'pending_verification' | 'disabled';
  autoSuspendEnabled: boolean;
  autoSuspendDaysAfterDue: number;
  autoReactivationEnabled: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface IspPackage {
  id: string;
  packageName: string;
  packageCode: string;
  downloadSpeedMbps: number;
  uploadSpeedMbps: number;
  bandwidthAllocation: string;
  price: number;
  currency: string;
  billingCycle: string;
  installationFee: number;
  activationFee: number;
  vatPercentage: number;
  totalWithVat: number;
  poolId?: string;
  burstEnabled: boolean;
  status: 'active' | 'inactive';
  subscriberCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MikrotikServer {
  id: string;
  routerName: string;
  ipAddress: string;
  apiPort: number;
  username: string;
  passwordEncrypted: string;
  apiVersion: 'RouterOS v6' | 'RouterOS v7';
  sslTls: boolean;
  connectionTimeoutSeconds: number;
  status: 'online' | 'offline' | 'warning' | 'disabled';
  lastPingMs?: number;
  lastChecked?: string;
  cpuLoadPercentage?: number;
  activeSessions?: number;
  branchId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RadiusServer {
  id: string;
  serverName: string;
  host: string;
  authPort: number;
  acctPort: number;
  secretEncrypted: string;
  nasIdentifier: string;
  timeoutSeconds: number;
  retryCount: number;
  enabled: boolean;
  status: 'online' | 'offline' | 'unreachable';
  lastChecked?: string;
  updatedAt: string;
}

export interface OltDevice {
  id: string;
  oltName: string;
  vendor: 'VSOL' | 'Huawei' | 'ZTE' | 'Fiberhome' | 'BDCOM' | 'Generic SNMP';
  model: string;
  ipAddress: string;
  snmpVersion: 'v1' | 'v2c' | 'v3';
  snmpCommunity: string;
  snmpPort: number;
  username: string;
  passwordEncrypted: string;
  location: string;
  ponPortsCount: number;
  activeOnuCount: number;
  description: string;
  status: 'online' | 'offline' | 'degraded';
  lastPingMs?: number;
  lastChecked?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OnuSettings {
  rxPowerMinDbm: number;
  rxPowerMaxDbm: number;
  txPowerMinDbm: number;
  txPowerMaxDbm: number;
  tempMaxCelsius: number;
  maxDistanceKm: number;
  offlineTimeoutMinutes: number;
  autoDeregisterDays: number;
  alarmRules: {
    losAlarm: boolean;
    dyingGaspAlarm: boolean;
    highRxPowerAlarm: boolean;
    lowRxPowerAlarm: boolean;
    highTemperatureAlarm: boolean;
  };
  updatedAt: string;
  updatedBy: string;
}

export interface IpPool {
  id: string;
  poolName: string;
  startIp: string;
  endIp: string;
  gateway: string;
  subnetMask: string;
  dns1: string;
  dns2: string;
  vlanId?: string;
  routerId?: string;
  totalIps: number;
  usedIps: number;
  reservedIps: number;
  status: 'active' | 'full' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface Vlan {
  id: string;
  vlanId: number;
  vlanName: string;
  description: string;
  interfaceName: string;
  routerId?: string;
  tagged: boolean;
  status: 'active' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface BandwidthProfile {
  id: string;
  profileName: string;
  downloadLimit: string;
  uploadLimit: string;
  burstDownloadLimit: string;
  burstUploadLimit: string;
  burstThresholdDownload: string;
  burstThresholdUpload: string;
  burstTimeSeconds: number;
  queueType: 'PCQ' | 'SFQ' | 'RED' | 'FIFO';
  priority: number;
  isDefault: boolean;
  updatedAt: string;
}

export interface NetworkMonitoringSettings {
  monitoringIntervalSeconds: number;
  pingTimeoutMs: number;
  retryCount: number;
  offlineThresholdMinutes: number;
  cpuThresholdPercent: number;
  memoryThresholdPercent: number;
  interfaceTrafficThresholdMbps: number;
  onuOfflineThresholdCount: number;
  ponAlarmThresholdCount: number;
  monitoredDevices: {
    mikrotik: boolean;
    olt: boolean;
    onu: boolean;
    pon: boolean;
    server: boolean;
    gateway: boolean;
  };
  updatedAt: string;
}

export interface FinanceSettings {
  baseCurrency: string;
  currencySymbol: string;
  fiscalYear: string;
  defaultTaxRate: number;
  defaultVatRate: number;
  taxInclusivePricing: boolean;
  accountingPeriod: 'Monthly' | 'Quarterly' | 'Yearly';
  paymentMethods: Array<{
    id: string;
    code: string;
    name: string;
    type: 'cash' | 'bank' | 'mfs' | 'gateway';
    chargePercent: number;
    enabled: boolean;
    accountNumber?: string;
  }>;
  bankAccounts: Array<{
    id: string;
    bankName: string;
    accountNumber: string;
    accountTitle: string;
    branchName: string;
    routingNumber?: string;
    isActive: boolean;
  }>;
  expenseCategories: string[];
  incomeCategories: string[];
  updatedAt: string;
}

export interface InvoiceSettings {
  invoicePrefix: string;
  invoiceNumberFormat: 'INV-YYYY-XXXXXX' | 'INV-XXXXXX' | 'BRANCH-INV-XXXX';
  startingInvoiceNumber: number;
  currentInvoiceSequence: number;
  receiptPrefix: string;
  customerIdPrefix: string;
  dueDays: number;
  gracePeriodDays: number;
  lateFeeAmount: number;
  lateFeeType: 'fixed' | 'percentage';
  autoInvoiceGeneration: boolean;
  autoInvoiceDaysBeforeMonth: number;
  autoReminderEnabled: boolean;
  autoReminderDaysBeforeDue: number;
  autoSuspendEnabled: boolean;
  autoReactivationOnPayment: boolean;
  invoiceNotes: string;
  updatedAt: string;
}

export interface Warehouse {
  id: string;
  code: string;
  name: string;
  location: string;
  managerName: string;
  branchId?: string;
  isDefault: boolean;
  status: 'active' | 'inactive';
}

export interface InventorySettings {
  warehouses: Warehouse[];
  productCategories: string[];
  units: string[];
  skuFormat: 'CAT-ID-XXXX' | 'PRD-XXXX' | 'NUMERIC-8';
  lowStockThreshold: number;
  allowNegativeStock: boolean;
  enableSerialTracking: boolean;
  enableWarrantyTracking: boolean;
  autoAdjustmentApproval: boolean;
  updatedAt: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  managerName: string;
  staffCount: number;
}

export interface Designation {
  id: string;
  title: string;
  departmentId: string;
  level: string;
}

export interface HrSettings {
  employeeIdFormat: 'EMP-XXXX' | 'DEP-XXXX' | 'YY-XXXX';
  departments: Department[];
  designations: Designation[];
  standardWorkingHoursPerDay: number;
  workingDaysPerWeek: number;
  weeklyHolidays: string[];
  leaveTypes: Array<{ name: string; daysPerYear: number; isPaid: boolean }>;
  overtimeRateMultiplier: number;
  payrollCycle: 'monthly_1st' | 'monthly_last' | 'biweekly';
  providentFundPercent: number;
  taxDeductionEnabled: boolean;
  updatedAt: string;
}

export interface NotificationSettings {
  channels: {
    sms: boolean;
    email: boolean;
    telegram: boolean;
    push: boolean;
    inApp: boolean;
  };
  events: Array<{
    id: string;
    eventKey: string;
    name: string;
    category: 'customer' | 'billing' | 'network' | 'security' | 'system';
    smsEnabled: boolean;
    emailEnabled: boolean;
    telegramEnabled: boolean;
    pushEnabled: boolean;
    inAppEnabled: boolean;
    description: string;
  }>;
  updatedAt: string;
}

export interface SmsGatewaySettings {
  provider: 'Greenweb' | 'Onnorokom' | 'BulkSMSBD' | 'Twilio' | 'Infobip' | 'Custom HTTP';
  apiUrl: string;
  apiKeyEncrypted: string;
  username: string;
  senderId: string;
  balanceCheckUrl: string;
  status: 'configured' | 'unconfigured' | 'error';
  currentBalance?: number;
  currency: string;
  templates: Array<{ id: string; key: string; name: string; template: string }>;
  updatedAt: string;
}

export interface SmtpSettings {
  host: string;
  port: number;
  username: string;
  passwordEncrypted: string;
  encryption: 'tls' | 'ssl' | 'none';
  senderName: string;
  senderEmail: string;
  replyToEmail: string;
  status: 'configured' | 'unconfigured' | 'error';
  lastTested?: string;
  templates: Array<{ id: string; key: string; subject: string; bodyHtml: string }>;
  updatedAt: string;
}

export interface TelegramSettings {
  botTokenEncrypted: string;
  botUsername: string;
  chatId: string;
  groupChatId: string;
  enabled: boolean;
  alertSeverityLevels: {
    info: boolean;
    warning: boolean;
    critical: boolean;
  };
  format: 'html' | 'markdown';
  status: 'connected' | 'disconnected' | 'error';
  lastTested?: string;
  updatedAt: string;
}

export interface AutomationRule {
  id: string;
  name: string;
  triggerEvent: string;
  actionType: string;
  schedule: string;
  conditions: Array<{ field: string; operator: string; value: string }>;
  enabled: boolean;
  lastRun?: string;
  executionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AppearanceSettings {
  themeMode: 'light' | 'dark' | 'system';
  primaryColor: string;
  sidebarStyle: 'full' | 'compact' | 'icons-only';
  dashboardLayout: 'standard' | 'dense' | 'wide';
  loginScreenStyle: 'classic' | 'minimal' | 'modern-split';
  companyLogoOnHeader: boolean;
  compactTables: boolean;
  updatedAt: string;
}

export interface LocalizationSettings {
  language: string;
  currencyCode: string;
  currencySymbol: string;
  timezone: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  numberFormat: '1,234,567.89' | '1.234.567,89' | '12,34,567.89';
  decimalPlaces: number;
  firstDayOfWeek: 'sunday' | 'monday' | 'saturday';
  updatedAt: string;
}

export interface Integration {
  id: string;
  name: string;
  category: 'payment' | 'messaging' | 'network' | 'accounting' | 'storage' | 'security';
  description: string;
  iconName: string;
  status: 'connected' | 'disconnected' | 'configuring';
  config: Record<string, string>;
  lastSynced?: string;
  isAvailable: boolean;
}

export interface ApiKey {
  id: string;
  name: string;
  keyPrefix: string;
  keyEncrypted: string;
  permissions: string[];
  ipRestrictions: string[];
  expiresAt: string | null;
  lastUsedAt: string | null;
  status: 'active' | 'revoked' | 'expired';
  createdAt: string;
  createdBy: string;
}

export interface Webhook {
  id: string;
  name: string;
  endpointUrl: string;
  secretMasked: string;
  secretEncrypted: string;
  events: string[];
  retryPolicy: 'immediate' | 'exponential_3' | 'exponential_5';
  status: 'active' | 'disabled' | 'failing';
  lastDeliveryStatus?: '200 OK' | '500 Error' | 'Timeout' | '404 Not Found';
  lastDeliveryTime?: string;
  failureCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  module: string;
  recordId: string;
  recordTitle?: string;
  oldValue: any;
  newValue: any;
  ipAddress: string;
  device: string;
  timestamp: string;
  status: 'success' | 'warning' | 'error';
}

export interface BackupHistoryItem {
  id: string;
  fileName: string;
  sizeBytes: number;
  sizeFormatted: string;
  type: 'manual' | 'scheduled' | 'pre_update';
  location: 'local_disk' | 's3_cloud' | 'google_drive';
  status: 'completed' | 'failed' | 'in_progress';
  createdAt: string;
  createdBy: string;
  checksum: string;
}

export interface BackupSettings {
  autoBackupEnabled: boolean;
  schedule: 'daily_midnight' | 'every_6_hours' | 'weekly_sunday';
  retentionDays: number;
  storageLocation: 'local_disk' | 's3_cloud' | 'google_drive';
  includeAuditLogs: boolean;
  includeCustomerFiles: boolean;
  encryptionPasswordProtected: boolean;
  lastBackupTime?: string;
  nextScheduledBackup?: string;
  history: BackupHistoryItem[];
  updatedAt: string;
}

export interface SystemHealthStatus {
  database: { status: 'healthy' | 'warning' | 'error'; latencyMs: number; poolSize: number; recordsCount: number };
  redis: { status: 'healthy' | 'warning' | 'error'; latencyMs: number; memoryUsedMb: number; hitRatePercent: number };
  queue: { status: 'healthy' | 'warning' | 'error'; pendingJobs: number; failedJobs: number; activeWorkers: number };
  storage: { status: 'healthy' | 'warning' | 'error'; totalGb: number; usedGb: number; freePercent: number };
  api: { status: 'healthy' | 'warning' | 'error'; avgResponseTimeMs: number; uptimePercentage: number; requests24h: number };
  monitoring: { status: 'healthy' | 'warning' | 'error'; onlineDevices: number; offlineDevices: number; activeAlerts: number };
  lastChecked: string;
}

export interface AboutSystemInfo {
  productName: string;
  edition: string;
  version: string;
  buildNumber: string;
  databaseVersion: string;
  licenseType: string;
  licensedTo: string;
  licenseExpiry: string;
  nodeVersion: string;
  environment: string;
  uptimeSeconds: number;
  supportEmail: string;
  supportPhone: string;
  docsUrl: string;
}
