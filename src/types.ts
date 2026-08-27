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
}

export interface Role {
  id: string;
  name: string;
  description: string;
  isSystem: boolean;
  permissions: { [module: string]: string[] };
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
  pollingIntervalSeconds?: number;
  highLatencyThresholdMs?: number;
  packetLossThresholdPercent?: number;
  cpuAlarmThresholdPercent?: number;
  memoryAlarmThresholdPercent?: number;
  alertEmail?: string;
  monitoringIntervalSeconds?: number;
  pingTimeoutMs?: number;
  retryCount?: number;
  offlineThresholdMinutes?: number;
  cpuThresholdPercent?: number;
  memoryThresholdPercent?: number;
  interfaceTrafficThresholdMbps?: number;
  onuOfflineThresholdCount?: number;
  ponAlarmThresholdCount?: number;
  monitoredDevices?: {
    mikrotik: boolean;
    olt: boolean;
    onu: boolean;
    pon: boolean;
    server: boolean;
    gateway: boolean;
  };
  updatedAt: string;
  updatedBy?: string;
}

export interface FinanceSettings {
  currency?: string;
  baseCurrency?: string;
  currencySymbol?: string;
  exchangeRateUsd?: number;
  fiscalYear?: string;
  fiscalYearStart?: string;
  taxIdentificationNumber?: string;
  vatNumber?: string;
  defaultTaxRate?: number;
  defaultTaxRatePercentage?: number;
  defaultVatRate?: number;
  taxInclusivePricing?: boolean;
  roundingMethod?: 'none' | 'round_half_up' | 'ceil' | 'floor';
  accountingPeriod?: 'Monthly' | 'Quarterly' | 'Yearly';
  paymentMethods?: Array<{
    id: string;
    code: string;
    name: string;
    type: 'cash' | 'bank' | 'mfs' | 'gateway';
    chargePercent: number;
    enabled: boolean;
    accountNumber?: string;
  }>;
  bankAccounts?: Array<{
    id: string;
    bankName: string;
    accountNumber: string;
    accountTitle: string;
    branchName: string;
    routingNumber?: string;
    isActive: boolean;
  }>;
  expenseCategories?: string[];
  incomeCategories?: string[];
  updatedAt: string;
  updatedBy?: string;
}

export interface InvoiceSettings {
  invoicePrefix?: string;
  nextInvoiceNumber?: number;
  billGenerationDay?: number;
  paymentDueDays?: number;
  autoGenerateInvoice?: boolean;
  termsAndConditions?: string;
  invoiceNumberFormat?: 'INV-YYYY-XXXXXX' | 'INV-XXXXXX' | 'BRANCH-INV-XXXX';
  startingInvoiceNumber?: number;
  currentInvoiceSequence?: number;
  receiptPrefix?: string;
  customerIdPrefix?: string;
  dueDays?: number;
  gracePeriodDays?: number;
  lateFeeAmount?: number;
  lateFeeType?: 'fixed' | 'percentage';
  autoInvoiceGeneration?: boolean;
  autoInvoiceDaysBeforeMonth?: number;
  autoReminderEnabled?: boolean;
  autoReminderDaysBeforeDue?: number;
  autoSuspendEnabled?: boolean;
  autoReactivationOnPayment?: boolean;
  invoiceNotes?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface Warehouse {
  id?: string;
  code?: string;
  warehouseCode?: string;
  name?: string;
  warehouseName?: string;
  location: string;
  managerName: string;
  contactPhone?: string;
  capacitySqFt?: number;
  branchId?: string;
  isDefault?: boolean;
  isPrimary?: boolean;
  status?: 'active' | 'inactive';
}

export interface InventorySettings {
  valuationMethod?: 'FIFO' | 'LIFO' | 'WAC';
  defaultUnitOfMeasure?: string;
  lowStockThresholdUnits?: number;
  barcodeFormat?: 'CODE128' | 'EAN13' | 'QR';
  trackSerialNumbers?: boolean;
  trackFiberDrumMeters?: boolean;
  autoPurchaseOrders?: boolean;
  warehouses?: Warehouse[];
  productCategories?: string[];
  units?: string[];
  skuFormat?: 'CAT-ID-XXXX' | 'PRD-XXXX' | 'NUMERIC-8';
  lowStockThreshold?: number;
  allowNegativeStock?: boolean;
  enableSerialTracking?: boolean;
  enableWarrantyTracking?: boolean;
  autoAdjustmentApproval?: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  managerName: string;
  staffCount: number;
}

export interface Designation {
  id?: string;
  title: string;
  department?: string;
  departmentId?: string;
  level: string;
  minSalary?: number;
  maxSalary?: number;
  employeeCount?: number;
  description?: string;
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

export interface HrPayrollSettings {
  workingDaysPerWeek?: number;
  workStartTime?: string;
  workEndTime?: string;
  overtimeMultiplier?: number;
  salaryDisbursementDay?: number;
  autoDeductTax?: boolean;
  allowSalaryAdvance?: boolean;
  payrollGenerationDay?: number;
  salaryPaymentDay?: number;
  overtimeHourlyMultiplier?: number;
  providentFundPercentage?: number;
  healthInsuranceDeduction?: number;
  latePenaltyDeductionPerDay?: number;
  updatedAt: string;
  updatedBy?: string;
}

export interface AttendanceSettings {
  workStartTime?: string;
  workEndTime?: string;
  gracePeriodMinutes?: number;
  halfDayThresholdHours?: number;
  biometricDeviceIp?: string;
  biometricDevicePort?: number;
  biometricDeviceComKey?: string;
  graceMinutesLate?: number;
  halfDayLateMinutes?: number;
  geoFenceRadiusMeters?: number;
  restrictBranchIp?: boolean;
  autoSyncAttendance?: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export interface LeaveTypeRule {
  id: string;
  name: string;
  daysAllowed: number;
  isPaid: boolean;
  carryForwardMax: number;
  requiresDocument: boolean;
}

export interface PaymentGateway {
  id: string;
  provider: 'bKash' | 'Nagad' | 'Rocket' | 'SSLCommerz' | 'Stripe' | 'AmarPay' | 'PortWallet';
  name: string;
  appKey: string;
  secretEncrypted: string;
  sandboxMode: boolean;
  chargePercentage: number;
  enabled: boolean;
  webhookUrl: string;
}

export interface PosCashSettings {
  defaultRegisterName?: string;
  openingFloatAmount?: number;
  maxDrawerCashLimit?: number;
  differenceToleranceAmount?: number;
  receiptPaperWidth?: '58mm' | '80mm';
  autoPrintReceipt?: boolean;
  receiptFooterText?: string;
  autoOpenDrawerOnPayment?: boolean;
  maxDailyCashVariance?: number;
  requireManagerSupervisorPin?: boolean;
  printReceiptOnCheckout?: boolean;
  receiptHeaderNotice?: string;
  cashInHandWarningLimit?: number;
  updatedAt: string;
  updatedBy?: string;
}

export interface AccountNode {
  id: string;
  code?: string;
  accountCode?: string;
  name?: string;
  accountName?: string;
  type: 'Asset' | 'Liability' | 'Equity' | 'Revenue' | 'Expense';
  balance: number;
  currency: string;
  isGroup: boolean;
  parentId?: string | null;
}

export interface TaxRule {
  id: string;
  taxName: string;
  ratePercentage: number;
  taxType: 'VAT' | 'SD' | 'AIT' | 'Custom Duty';
  isDefault: boolean;
  taxNumberRequired: boolean;
  glAccountCode: string;
}

export interface CustomerPortalSettings {
  portalUrl?: string;
  portalEnabled?: boolean;
  allowSelfRegistration?: boolean;
  allowOnlinePayment?: boolean;
  allowTicketCreation?: boolean;
  allowWifiPasswordChange?: boolean;
  allowOnlineRecharge?: boolean;
  allowPackageChange?: boolean;
  allowTicketSubmission?: boolean;
  allowBandwidthSpeedtest?: boolean;
  showUsageGraphs?: boolean;
  portalWelcomeNotice?: string;
  updatedAt: string;
  updatedBy?: string;
}

export interface LeadPipelineSettings {
  leadAutoAssignEnabled?: boolean;
  autoAssignLeads?: boolean;
  defaultSalesAgentId?: string;
  slaResponseHours?: number;
  surveyRequirementDistanceMeters?: number;
  surveyTimeoutHours?: number;
  autoFollowupSms?: boolean;
  notifySalesOfficerSms?: boolean;
  updatedAt: string;
  updatedBy?: string;
}

export interface TicketSettings {
  autoAssignTickets: boolean;
  slaResolutionHours: number;
  escalationManagerEmail: string;
  allowCustomerReopen: boolean;
  closeResolvedAfterDays: number;
  updatedAt: string;
  updatedBy?: string;
}

export interface ResellerSettings {
  commissionModel?: 'percentage' | 'fixed_per_user' | 'tiered';
  defaultCommissionPercentage?: number;
  maxCreditLimit?: number;
  settlementDays?: number;
  isolateSubscribers?: boolean;
  allowCustomBranding?: boolean;
  autoSuspendOnOverdraft?: boolean;
  allowCustomPackages?: boolean;
  allowSubResellers?: boolean;
  minimumWalletBalance?: number;
  creditLimit?: number;
  updatedAt: string;
  updatedBy?: string;
}

export interface Supplier {
  id: string;
  supplierName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  productCategory: string;
  paymentTerms: string;
  rating: number;
}

export interface SmsGateway {
  id: string;
  provider: 'Greenweb' | 'Onnorokom' | 'BulkSMSBD' | 'Twilio' | 'Infobip' | 'Custom HTTP';
  gatewayName: string;
  apiUrl: string;
  apiKeyEncrypted: string;
  senderId: string;
  isMasking: boolean;
  balanceUnits: number;
  isDefault: boolean;
  status: 'active' | 'inactive';
}

export interface EmailSmtpSettings {
  host: string;
  port: number;
  encryption: 'TLS' | 'STARTTLS' | 'None';
  username: string;
  passwordEncrypted: string;
  fromEmail: string;
  fromName: string;
  updatedAt: string;
  updatedBy: string;
}

export interface NotificationTemplate {
  id: string;
  templateName: string;
  channel: 'sms' | 'email' | 'whatsapp';
  eventTrigger: string;
  subject?: string;
  bodyTemplate: string;
  isActive: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  ipAddress: string;
  module: string;
  action: string;
  details: string;
  diffJson?: any;
}

export interface BackupJob {
  id: string;
  fileName: string;
  timestamp: string;
  fileSizeBytes: string;
  backupType: 'automatic' | 'manual';
  storageLocation: string;
  status: 'completed' | 'failed' | 'in_progress';
}

export interface SystemMaintenanceSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  allowedIps: string;
  updatedAt: string;
  updatedBy: string;
}

export interface DatabaseSettings {
  engine: string;
  version: string;
  host: string;
  port: number;
  databaseName: string;
  totalSizeBytes: string;
  activeConnections: number;
  maxConnections: number;
  idleConnections: number;
  cacheHitRatio: number;
  tableCount: number;
}

export interface ApiKeyItem {
  id: string;
  name: string;
  tokenMasked: string;
  permissions: string[];
  createdAt: string;
}

export interface WebhookItem {
  id: string;
  url: string;
  events: string[];
  status: 'active' | 'disabled';
  secret: string;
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
