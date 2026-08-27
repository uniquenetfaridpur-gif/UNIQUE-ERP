import { Router, Request, Response } from 'express';
import { dbManager } from './db.js';
import {
  computeDiff,
  encryptSecret,
  generateApiKey,
  generateId,
  hasPermission,
  hashPassword,
  maskSecret,
  verifyPassword
} from './security.js';
import {
  AuditLog,
  Branch,
  IspPackage,
  MikrotikServer,
  RadiusServer,
  OltDevice,
  IpPool,
  Vlan,
  BandwidthProfile,
  Role,
  User,
  AutomationRule,
  ApiKey,
  Webhook
} from './types.js';

export const apiRouter = Router();

// Simulated active session/user context with easy live switcher
let currentActiveUserId = 'usr_admin';

function getCurrentUser(): { user: User; role: Role } {
  const users = dbManager.get('users');
  const roles = dbManager.get('roles');
  
  const user = users.find(u => u.id === currentActiveUserId) || users[0];
  const role = roles.find(r => r.id === user.roleId) || roles[0];
  return { user, role };
}

// Global authorization middleware
function requirePerm(moduleKey: string, action: string) {
  return (req: Request, res: Response, next: Function) => {
    const { role } = getCurrentUser();
    if (!hasPermission(role, moduleKey, action)) {
      return res.status(403).json({
        error: `Forbidden: Current role '${role.name}' does not have '${action}' permission for '${moduleKey}'.`,
        code: 'INSUFFICIENT_PERMISSIONS'
      });
    }
    next();
  };
}

// ----------------------------------------------------
// 0. AUTH & ACTIVE USER CONTEXT
// ----------------------------------------------------
apiRouter.get('/auth/me', (req, res) => {
  const { user, role } = getCurrentUser();
  const allRoles = dbManager.get('roles');
  const allBranches = dbManager.get('branches');
  const company = dbManager.get('company');

  // Sanitize user
  const sanitizedUser = { ...user };
  delete sanitizedUser.passwordHash;

  res.json({
    user: sanitizedUser,
    role,
    availableRoles: allRoles,
    branches: allBranches,
    company: {
      name: company.companyName,
      logoUrl: company.logoUrl,
      currency: company.currency
    }
  });
});

apiRouter.post('/auth/switch-role', (req, res) => {
  const { roleId, userId } = req.body;
  const users = dbManager.get('users');
  const roles = dbManager.get('roles');

  if (userId) {
    const found = users.find(u => u.id === userId);
    if (found) {
      currentActiveUserId = found.id;
      return res.json({ success: true, user: found });
    }
  }

  if (roleId) {
    const targetRole = roles.find(r => r.id === roleId);
    if (targetRole) {
      let targetUser = users.find(u => u.roleId === roleId);
      if (!targetUser) {
        // Switch admin user's role temporarily
        const adminUser = users.find(u => u.id === 'usr_admin') || users[0];
        adminUser.roleId = roleId;
        dbManager.saveDatabase();
        targetUser = adminUser;
      }
      currentActiveUserId = targetUser.id;
      return res.json({ success: true, user: targetUser, role: targetRole });
    }
  }

  res.status(400).json({ error: 'Invalid user or role target' });
});

apiRouter.post('/auth/sync-firebase', (req, res) => {
  try {
    const { uid, email, displayName, photoURL } = req.body;
    if (!uid && !email) {
      return res.status(400).json({ error: 'Missing UID or email in payload' });
    }

    const users = dbManager.get('users');
    const roles = dbManager.get('roles');
    const sessions = dbManager.get('sessions');
    const auditLogs = dbManager.get('auditLogs');

    // Find existing user by email or by id
    let user = users.find(u => (email && u.email.toLowerCase() === email.toLowerCase()) || u.id === uid);

    if (!user) {
      // Create new operator profile
      const isSuperAdminEmail = email && (email.includes('admin') || email === 'uniquenetfaridpur@gmail.com');
      const defaultRole = isSuperAdminEmail
        ? (roles.find(r => r.name.toLowerCase().includes('super') || r.name.toLowerCase().includes('admin')) || roles[0])
        : roles[0];

      user = {
        id: uid || generateId('usr_'),
        username: email ? email.split('@')[0] : 'operator',
        fullName: displayName || 'Enterprise Operator',
        email: email || 'operator@skynetisp.com',
        mobile: '+880 1711-000000',
        designation: isSuperAdminEmail ? 'Chief Network Architect' : 'Operations Specialist',
        department: isSuperAdminEmail ? 'Executive NOC' : 'Technical Support',
        branchId: 'br_hq',
        roleId: defaultRole.id,
        avatarUrl: photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        twoFactorEnabled: true,
        status: 'active',
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      users.push(user);
    } else {
      user.lastLogin = new Date().toISOString();
      if (displayName && user.fullName === 'Sarah Jenkins' && displayName !== 'Sarah Jenkins') {
        user.fullName = displayName;
      }
      if (photoURL && !user.avatarUrl) {
        user.avatarUrl = photoURL;
      }
    }

    currentActiveUserId = user.id;

    // Register active user session
    const ip = req.headers['x-forwarded-for']?.toString().split(',')[0] || req.socket.remoteAddress || '103.145.112.45';
    const userAgent = req.headers['user-agent'] || 'Chrome / macOS';
    
    // Check if session already exists for this client or create new
    const existingCurrentSession = sessions.find(s => s.userId === user!.id && s.isCurrent);
    if (existingCurrentSession) {
      existingCurrentSession.lastActiveTime = new Date().toISOString();
      existingCurrentSession.status = 'active';
    } else {
      // Mark others non-current
      sessions.forEach(s => {
        if (s.userId === user!.id) s.isCurrent = false;
      });
      sessions.unshift({
        id: generateId('sess_'),
        userId: user.id,
        ipAddress: ip.replace('::ffff:', ''),
        device: 'Web Client (Firebase Auth)',
        browser: userAgent.includes('Firefox') ? 'Firefox' : userAgent.includes('Safari') && !userAgent.includes('Chrome') ? 'Safari' : 'Chrome 128.0',
        os: userAgent.includes('Mac') ? 'macOS Sonoma' : userAgent.includes('Windows') ? 'Windows 11' : 'Linux x86_64',
        location: 'Dhaka, Bangladesh',
        loginTime: new Date().toISOString(),
        lastActiveTime: new Date().toISOString(),
        isCurrent: true,
        status: 'active'
      });
    }

    // Append Audit Log
    auditLogs.unshift({
      id: generateId('audit_'),
      userId: user.id,
      userName: user.fullName,
      userRole: roles.find(r => r.id === user!.roleId)?.name || 'Admin',
      action: 'LOGIN',
      module: 'AUTH',
      recordId: user.id,
      recordTitle: `Firebase Auth Session (${email || uid})`,
      oldValue: null,
      newValue: { lastLogin: user.lastLogin, email: user.email },
      ipAddress: ip.replace('::ffff:', ''),
      device: 'Web Client (Firebase)',
      status: 'success',
      timestamp: new Date().toISOString()
    });

    dbManager.saveDatabase();

    const role = roles.find(r => r.id === user!.roleId) || roles[0];
    const allRoles = dbManager.get('roles');
    const allBranches = dbManager.get('branches');

    res.json({
      success: true,
      user,
      role,
      availableRoles: allRoles,
      branches: allBranches
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to synchronize Firebase session' });
  }
});

apiRouter.post('/auth/logout-firebase', (req, res) => {
  try {
    const sessions = dbManager.get('sessions');
    const auditLogs = dbManager.get('auditLogs');
    const { user, role } = getCurrentUser();

    sessions.forEach(s => {
      if (s.userId === user.id && s.isCurrent) {
        s.status = 'terminated';
        s.isCurrent = false;
      }
    });

    auditLogs.unshift({
      id: generateId('audit_'),
      userId: user.id,
      userName: user.fullName,
      userRole: role.name,
      action: 'LOGOUT',
      module: 'AUTH',
      recordId: user.id,
      recordTitle: `Firebase Session Terminated (${user.email})`,
      oldValue: { status: 'active' },
      newValue: { status: 'terminated' },
      ipAddress: '103.145.112.45',
      device: 'Web Client',
      status: 'success',
      timestamp: new Date().toISOString()
    });

    dbManager.saveDatabase();
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to process logout' });
  }
});

// ----------------------------------------------------
// 1. GLOBAL SEARCH
// ----------------------------------------------------
apiRouter.get('/settings/search', (req, res) => {
  const query = String(req.query.q || '').toLowerCase().trim();
  if (!query) {
    return res.json([]);
  }

  const searchableIndex = [
    { title: 'Company Information', category: 'Company', path: '/settings/company', keywords: 'company name address logo vat tax tin website email phone currency footer' },
    { title: 'My Profile', category: 'Profile', path: '/settings/profile', keywords: 'profile password change 2fa mobile sessions active devices logout' },
    { title: 'Users & Roles (RBAC)', category: 'Users & Roles', path: '/settings/users-roles', keywords: 'users roles permissions rbac create user assign role branch reset password' },
    { title: 'Security & 2FA Policy', category: 'Security', path: '/settings/security', keywords: 'security password policy 2fa lockout ip restriction session timeout logs' },
    { title: 'Branch Management', category: 'Branches', path: '/settings/branches', keywords: 'branch multi-branch code location manager hq' },
    { title: 'ISP General Configuration', category: 'ISP Configuration', path: '/settings/isp-general', keywords: 'isp billing cycle grace period auto suspend auto reactivation' },
    { title: 'ISP Packages & Tariffs', category: 'ISP Configuration', path: '/settings/isp-packages', keywords: 'packages bandwidth mbps price download upload speed tariff' },
    { title: 'MikroTik RouterOS API', category: 'ISP Configuration', path: '/settings/mikrotik', keywords: 'mikrotik routeros router api ssl port test connection' },
    { title: 'RADIUS AAA Server', category: 'ISP Configuration', path: '/settings/radius', keywords: 'radius aaa freeradius auth acct nas secret timeout' },
    { title: 'OLT Devices (GPON/EPON)', category: 'ISP Configuration', path: '/settings/olt', keywords: 'olt vsol huawei zte gpon epon snmp optical pon' },
    { title: 'ONU / ONT Thresholds', category: 'ISP Configuration', path: '/settings/onu', keywords: 'onu ont rx optical power tx temperature fiber cut alarm' },
    { title: 'IP Pools & Subnets', category: 'ISP Configuration', path: '/settings/ip-pools', keywords: 'ip pool subnet cgnat pppoe gateway dns public ip' },
    { title: 'VLAN Management', category: 'ISP Configuration', path: '/settings/vlan', keywords: 'vlan tag trunk interface routerid isolation' },
    { title: 'Bandwidth & QoS Profiles', category: 'ISP Configuration', path: '/settings/bandwidth', keywords: 'bandwidth burst pcq queue priority qos limit' },
    { title: 'Network Health Monitoring', category: 'ISP Configuration', path: '/settings/network-monitoring', keywords: 'monitoring ping snmp threshold cpu memory alarm alert' },
    { title: 'Finance & Accounts', category: 'Finance', path: '/settings/finance', keywords: 'finance currency tax vat bank accounts payment methods bkash nagad' },
    { title: 'Invoice & Billing Sequences', category: 'Invoice & Billing', path: '/settings/billing', keywords: 'invoice sequence prefix due date late fee auto reminder' },
    { title: 'Inventory & Warehouses', category: 'Inventory', path: '/settings/inventory', keywords: 'inventory warehouse stock sku category low stock serial warranty' },
    { title: 'HR & Payroll Settings', category: 'HR & Payroll', path: '/settings/hr', keywords: 'hr departments designations leaves salary payroll working hours' },
    { title: 'Notification Events Engine', category: 'Notifications', path: '/settings/notifications', keywords: 'notifications events channels email sms telegram push' },
    { title: 'SMS Gateway Configuration', category: 'SMS Gateway', path: '/settings/sms-gateway', keywords: 'sms gateway greenweb onnorokom bulksms senderid balance' },
    { title: 'Email / SMTP Server', category: 'Email & SMTP', path: '/settings/email-smtp', keywords: 'smtp email sendgrid mail host port tls ssl templates' },
    { title: 'Telegram NOC Alerts Bot', category: 'Telegram', path: '/settings/telegram', keywords: 'telegram bot token chatid critical alert severity noc' },
    { title: 'Automation Workflow Rules', category: 'Automation', path: '/settings/automation', keywords: 'automation cron schedule trigger action rules auto suspend' },
    { title: 'Appearance & UI Branding', category: 'Appearance', path: '/settings/appearance', keywords: 'appearance theme dark light mode color sidebar compact' },
    { title: 'Localization & Formats', category: 'Localization', path: '/settings/localization', keywords: 'localization language currency timezone date format bangla' },
    { title: 'Integrations Marketplace', category: 'Integrations', path: '/settings/integrations', keywords: 'integrations mikrotik bkash sendgrid payment gateway' },
    { title: 'API Keys & Webhooks', category: 'API & Webhooks', path: '/settings/api-webhooks', keywords: 'api keys webhooks secret endpoint rest token' },
    { title: 'Audit Trail & Activity Logs', category: 'Audit Logs', path: '/settings/audit-logs', keywords: 'audit logs trail history user changes immutable diff' },
    { title: 'Backup & Disaster Recovery', category: 'Backup & Restore', path: '/settings/backup-restore', keywords: 'backup restore s3 snapshot schedule download history' },
    { title: 'Data Management & Export', category: 'Data Management', path: '/settings/data-management', keywords: 'data management export import csv excel cleanup duplicates' },
    { title: 'System Maintenance & Health', category: 'System Maintenance', path: '/settings/system-maintenance', keywords: 'maintenance health redis queue database cache index' },
    { title: 'About ERP System', category: 'About System', path: '/settings/about', keywords: 'about system version build license docs support' }
  ];

  const results = searchableIndex.filter(item => {
    return item.title.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query) ||
      item.keywords.toLowerCase().includes(query);
  });

  res.json(results);
});

// ----------------------------------------------------
// 2. COMPANY SETTINGS
// ----------------------------------------------------
apiRouter.get('/settings/company', (req, res) => {
  const company = dbManager.get('company');
  res.json(company);
});

apiRouter.put('/settings/company', requirePerm('company', 'edit'), (req, res) => {
  const { user } = getCurrentUser();
  const oldCompany = dbManager.get('company');
  const newCompany = {
    ...oldCompany,
    ...req.body,
    updatedAt: new Date().toISOString(),
    updatedBy: user.fullName
  };

  const diff = computeDiff(oldCompany, newCompany);
  dbManager.set('company', newCompany);

  dbManager.logAudit({
    userId: user.id,
    userName: user.fullName,
    userRole: user.designation,
    action: 'UPDATE_COMPANY_SETTINGS',
    module: 'Company',
    recordId: newCompany.id,
    recordTitle: newCompany.companyName,
    oldValue: diff.oldVal,
    newValue: diff.newVal,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, company: newCompany, message: 'Company settings updated successfully.' });
});

// ----------------------------------------------------
// 3. USER PROFILE
// ----------------------------------------------------
apiRouter.get('/settings/profile', (req, res) => {
  const { user } = getCurrentUser();
  const sessions = dbManager.get('sessions').filter(s => s.userId === user.id);
  const sanitizedUser = { ...user };
  delete sanitizedUser.passwordHash;

  res.json({
    profile: sanitizedUser,
    sessions
  });
});

apiRouter.put('/settings/profile', (req, res) => {
  const { user } = getCurrentUser();
  const users = dbManager.get('users');
  const targetUserIndex = users.findIndex(u => u.id === user.id);

  if (targetUserIndex === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const oldUser = users[targetUserIndex];
  const updatedUser: User = {
    ...oldUser,
    fullName: req.body.fullName || oldUser.fullName,
    mobile: req.body.mobile || oldUser.mobile,
    email: req.body.email || oldUser.email,
    avatarUrl: req.body.avatarUrl || oldUser.avatarUrl,
    twoFactorEnabled: req.body.twoFactorEnabled !== undefined ? req.body.twoFactorEnabled : oldUser.twoFactorEnabled,
    updatedAt: new Date().toISOString()
  };

  users[targetUserIndex] = updatedUser;
  dbManager.set('users', users);

  res.json({ success: true, profile: updatedUser, message: 'Profile updated successfully' });
});

apiRouter.post('/settings/profile/change-password', (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;
  const { user } = getCurrentUser();

  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ error: 'New password must be at least 8 characters long.' });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const users = dbManager.get('users');
  const targetUser = users.find(u => u.id === user.id);

  if (targetUser?.passwordHash && !verifyPassword(currentPassword, targetUser.passwordHash)) {
    return res.status(400).json({ error: 'Current password is incorrect.' });
  }

  if (targetUser) {
    targetUser.passwordHash = hashPassword(newPassword);
    targetUser.updatedAt = new Date().toISOString();
    dbManager.set('users', users);
  }

  dbManager.logAudit({
    userId: user.id,
    userName: user.fullName,
    userRole: user.designation,
    action: 'CHANGE_PASSWORD',
    module: 'Profile',
    recordId: user.id,
    recordTitle: user.username,
    oldValue: { password: '••••••••' },
    newValue: { password: '••••••••' },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, message: 'Password changed successfully.' });
});

apiRouter.get('/settings/profile/sessions', (req, res) => {
  const { user } = getCurrentUser();
  const sessions = dbManager.get('sessions').filter(s => s.userId === user.id);
  res.json(sessions);
});

apiRouter.post('/settings/profile/sessions/terminate-all', (req, res) => {
  const { user } = getCurrentUser();
  let sessions = dbManager.get('sessions');
  
  // Keep only current session active
  sessions = sessions.map(s => {
    if (s.userId === user.id && !s.isCurrent) {
      return { ...s, status: 'terminated' as const };
    }
    return s;
  });

  dbManager.set('sessions', sessions);

  dbManager.logAudit({
    userId: user.id,
    userName: user.fullName,
    userRole: user.designation,
    action: 'TERMINATE_ALL_SESSIONS',
    module: 'Profile',
    recordId: user.id,
    recordTitle: user.username,
    oldValue: {},
    newValue: { status: 'terminated_all_others' },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, message: 'All other active sessions have been terminated.' });
});

apiRouter.delete('/settings/profile/sessions/:id', (req, res) => {
  const { id } = req.params;
  const { user } = getCurrentUser();
  let sessions = dbManager.get('sessions');
  const targetSession = sessions.find(s => s.id === id && s.userId === user.id);

  if (!targetSession) {
    return res.status(404).json({ error: 'Session not found or already expired.' });
  }

  if (targetSession.isCurrent) {
    return res.status(400).json({ error: 'Cannot terminate your current active session from this panel.' });
  }

  sessions = sessions.map(s => {
    if (s.id === id) {
      return { ...s, status: 'terminated' as const };
    }
    return s;
  });

  dbManager.set('sessions', sessions);

  dbManager.logAudit({
    userId: user.id,
    userName: user.fullName,
    userRole: user.designation,
    action: 'TERMINATE_SESSION',
    module: 'Profile',
    recordId: targetSession.id,
    recordTitle: `${targetSession.device} (${targetSession.ipAddress})`,
    oldValue: { status: 'active', ip: targetSession.ipAddress },
    newValue: { status: 'terminated' },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, message: `Session on ${targetSession.device} terminated successfully.` });
});

apiRouter.post('/settings/profile/sessions/:id/terminate', (req, res) => {
  const { id } = req.params;
  const { user } = getCurrentUser();
  let sessions = dbManager.get('sessions');
  const targetSession = sessions.find(s => s.id === id && s.userId === user.id);

  if (!targetSession) {
    return res.status(404).json({ error: 'Session not found or already expired.' });
  }

  if (targetSession.isCurrent) {
    return res.status(400).json({ error: 'Cannot terminate your current active session from this panel.' });
  }

  sessions = sessions.map(s => {
    if (s.id === id) {
      return { ...s, status: 'terminated' as const };
    }
    return s;
  });

  dbManager.set('sessions', sessions);

  dbManager.logAudit({
    userId: user.id,
    userName: user.fullName,
    userRole: user.designation,
    action: 'TERMINATE_SESSION',
    module: 'Profile',
    recordId: targetSession.id,
    recordTitle: `${targetSession.device} (${targetSession.ipAddress})`,
    oldValue: { status: 'active', ip: targetSession.ipAddress },
    newValue: { status: 'terminated' },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, message: `Session on ${targetSession.device} terminated successfully.` });
});

// ----------------------------------------------------
// 4. USERS & ROLES (RBAC)
// ----------------------------------------------------
apiRouter.get('/settings/users', (req, res) => {
  const users = dbManager.get('users').map(u => {
    const copy = { ...u };
    delete copy.passwordHash;
    return copy;
  });
  const roles = dbManager.get('roles');
  const branches = dbManager.get('branches');
  res.json({ users, roles, branches });
});

apiRouter.post('/settings/users', requirePerm('users', 'create'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const users = dbManager.get('users');
  
  const newUser: User = {
    id: generateId('usr'),
    username: req.body.username,
    fullName: req.body.fullName,
    email: req.body.email,
    mobile: req.body.mobile || '',
    designation: req.body.designation || 'Staff',
    department: req.body.department || 'Operations',
    branchId: req.body.branchId || 'br_hq',
    roleId: req.body.roleId || 'role_viewer',
    avatarUrl: req.body.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    twoFactorEnabled: false,
    status: req.body.status || 'active',
    lastLogin: 'Never',
    passwordHash: hashPassword(req.body.password || 'Pass@123456'),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  users.push(newUser);
  dbManager.set('users', users);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_USER',
    module: 'Users',
    recordId: newUser.id,
    recordTitle: newUser.username,
    oldValue: null,
    newValue: { username: newUser.username, roleId: newUser.roleId },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  const sanitized = { ...newUser };
  delete sanitized.passwordHash;
  res.status(201).json({ success: true, user: sanitized });
});

apiRouter.put('/settings/users/:id', requirePerm('users', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const users = dbManager.get('users');
  const index = users.findIndex(u => u.id === req.params.id);

  if (index === -1) return res.status(404).json({ error: 'User not found' });

  const oldUser = users[index];
  const updatedUser: User = {
    ...oldUser,
    ...req.body,
    id: oldUser.id,
    updatedAt: new Date().toISOString()
  };

  if (req.body.password) {
    updatedUser.passwordHash = hashPassword(req.body.password);
  }

  users[index] = updatedUser;
  dbManager.set('users', users);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_USER',
    module: 'Users',
    recordId: updatedUser.id,
    recordTitle: updatedUser.username,
    oldValue: { status: oldUser.status, roleId: oldUser.roleId },
    newValue: { status: updatedUser.status, roleId: updatedUser.roleId },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  const sanitized = { ...updatedUser };
  delete sanitized.passwordHash;
  res.json({ success: true, user: sanitized });
});

apiRouter.delete('/settings/users/:id', requirePerm('users', 'delete'), (req, res) => {
  const { user: actor } = getCurrentUser();
  if (req.params.id === 'usr_admin') {
    return res.status(400).json({ error: 'Cannot delete the root Super Administrator.' });
  }

  let users = dbManager.get('users');
  const targetUser = users.find(u => u.id === req.params.id);
  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  users = users.filter(u => u.id !== req.params.id);
  dbManager.set('users', users);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'DELETE_USER',
    module: 'Users',
    recordId: targetUser.id,
    recordTitle: targetUser.username,
    oldValue: targetUser,
    newValue: null,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'warning'
  });

  res.json({ success: true, message: 'User removed.' });
});

// ROLES CRUD
apiRouter.get('/settings/roles', (req, res) => {
  res.json(dbManager.get('roles'));
});

apiRouter.post('/settings/roles', requirePerm('users', 'create'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const roles = dbManager.get('roles');

  const newRole: Role = {
    id: generateId('role'),
    name: req.body.name,
    description: req.body.description || '',
    isSystem: false,
    permissions: req.body.permissions || {},
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  roles.push(newRole);
  dbManager.set('roles', roles);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_ROLE',
    module: 'Roles',
    recordId: newRole.id,
    recordTitle: newRole.name,
    oldValue: null,
    newValue: newRole,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.status(201).json({ success: true, role: newRole });
});

apiRouter.put('/settings/roles/:id', requirePerm('users', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const roles = dbManager.get('roles');
  const index = roles.findIndex(r => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Role not found' });

  const oldRole = roles[index];
  const updatedRole: Role = {
    ...oldRole,
    name: req.body.name || oldRole.name,
    description: req.body.description !== undefined ? req.body.description : oldRole.description,
    permissions: req.body.permissions || oldRole.permissions,
    updatedAt: new Date().toISOString()
  };

  roles[index] = updatedRole;
  dbManager.set('roles', roles);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_ROLE',
    module: 'Roles',
    recordId: updatedRole.id,
    recordTitle: updatedRole.name,
    oldValue: oldRole.permissions,
    newValue: updatedRole.permissions,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, role: updatedRole });
});

// ----------------------------------------------------
// 5. SECURITY SETTINGS
// ----------------------------------------------------
apiRouter.get('/settings/security', (req, res) => {
  const security = dbManager.get('securitySettings');
  const logs = dbManager.get('securityLogs');
  res.json({ settings: security, logs });
});

apiRouter.put('/settings/security', requirePerm('security', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const oldSec = dbManager.get('securitySettings');
  const newSec = {
    ...oldSec,
    ...req.body,
    updatedAt: new Date().toISOString(),
    updatedBy: actor.fullName
  };

  const diff = computeDiff(oldSec, newSec);
  dbManager.set('securitySettings', newSec);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_SECURITY_POLICY',
    module: 'Security',
    recordId: 'security_policy',
    recordTitle: 'Global Security Controls',
    oldValue: diff.oldVal,
    newValue: diff.newVal,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, settings: newSec, message: 'Security policies updated successfully.' });
});

// ----------------------------------------------------
// 6. BRANCHES
// ----------------------------------------------------
apiRouter.get('/settings/branches', (req, res) => {
  res.json(dbManager.get('branches'));
});

apiRouter.post('/settings/branches', requirePerm('company', 'create'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const branches = dbManager.get('branches');

  const newBranch: Branch = {
    id: generateId('br'),
    branchCode: req.body.branchCode,
    branchName: req.body.branchName,
    address: req.body.address,
    phone: req.body.phone || '',
    email: req.body.email || '',
    managerName: req.body.managerName || 'Unassigned',
    status: req.body.status || 'active',
    isHeadquarter: req.body.isHeadquarter || false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  branches.push(newBranch);
  dbManager.set('branches', branches);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_BRANCH',
    module: 'Branches',
    recordId: newBranch.id,
    recordTitle: newBranch.branchName,
    oldValue: null,
    newValue: newBranch,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.status(201).json({ success: true, branch: newBranch });
});

apiRouter.put('/settings/branches/:id', requirePerm('company', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const branches = dbManager.get('branches');
  const index = branches.findIndex(b => b.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Branch not found' });

  const oldBranch = branches[index];
  const updatedBranch: Branch = {
    ...oldBranch,
    ...req.body,
    id: oldBranch.id,
    updatedAt: new Date().toISOString()
  };

  branches[index] = updatedBranch;
  dbManager.set('branches', branches);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_BRANCH',
    module: 'Branches',
    recordId: updatedBranch.id,
    recordTitle: updatedBranch.branchName,
    oldValue: oldBranch,
    newValue: updatedBranch,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, branch: updatedBranch });
});

apiRouter.delete('/settings/branches/:id', requirePerm('company', 'delete'), (req, res) => {
  const { user: actor } = getCurrentUser();
  let branches = dbManager.get('branches');
  const target = branches.find(b => b.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Branch not found' });
  if (target.isHeadquarter) return res.status(400).json({ error: 'Cannot delete Headquarter branch' });

  branches = branches.filter(b => b.id !== req.params.id);
  dbManager.set('branches', branches);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'DELETE_BRANCH',
    module: 'Branches',
    recordId: target.id,
    recordTitle: target.branchName,
    oldValue: target,
    newValue: null,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'warning'
  });

  res.json({ success: true, message: 'Branch removed successfully.' });
});

// ----------------------------------------------------
// 7. ISP GENERAL & PACKAGES
// ----------------------------------------------------
apiRouter.get('/settings/isp/general', (req, res) => {
  res.json(dbManager.get('ispGeneral'));
});

apiRouter.put('/settings/isp/general', requirePerm('isp', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const oldGen = dbManager.get('ispGeneral');
  const newGen = {
    ...oldGen,
    ...req.body,
    updatedAt: new Date().toISOString(),
    updatedBy: actor.fullName
  };

  const diff = computeDiff(oldGen, newGen);
  dbManager.set('ispGeneral', newGen);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_ISP_GENERAL_CONFIG',
    module: 'ISP General',
    recordId: 'isp_general_config',
    recordTitle: newGen.ispName,
    oldValue: diff.oldVal,
    newValue: diff.newVal,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, settings: newGen });
});

apiRouter.get('/settings/isp/packages', (req, res) => {
  res.json(dbManager.get('ispPackages'));
});

apiRouter.post('/settings/isp/packages', requirePerm('isp', 'create'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const packages = dbManager.get('ispPackages');

  const price = Number(req.body.price) || 0;
  const vat = Number(req.body.vatPercentage) || 5;
  const total = price + (price * vat / 100);

  const newPkg: IspPackage = {
    id: generateId('pkg'),
    packageName: req.body.packageName,
    packageCode: req.body.packageCode,
    downloadSpeedMbps: Number(req.body.downloadSpeedMbps) || 10,
    uploadSpeedMbps: Number(req.body.uploadSpeedMbps) || 10,
    bandwidthAllocation: `${req.body.downloadSpeedMbps || 10}M/${req.body.uploadSpeedMbps || 10}M`,
    price,
    currency: req.body.currency || 'BDT',
    billingCycle: req.body.billingCycle || 'Monthly',
    installationFee: Number(req.body.installationFee) || 0,
    activationFee: Number(req.body.activationFee) || 0,
    vatPercentage: vat,
    totalWithVat: total,
    burstEnabled: Boolean(req.body.burstEnabled),
    status: req.body.status || 'active',
    subscriberCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  packages.push(newPkg);
  dbManager.set('ispPackages', packages);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_ISP_PACKAGE',
    module: 'ISP Packages',
    recordId: newPkg.id,
    recordTitle: newPkg.packageName,
    oldValue: null,
    newValue: newPkg,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.status(201).json({ success: true, package: newPkg });
});

apiRouter.put('/settings/isp/packages/:id', requirePerm('isp', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const packages = dbManager.get('ispPackages');
  const index = packages.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Package not found' });

  const oldPkg = packages[index];
  const price = Number(req.body.price !== undefined ? req.body.price : oldPkg.price);
  const vat = Number(req.body.vatPercentage !== undefined ? req.body.vatPercentage : oldPkg.vatPercentage);
  const total = price + (price * vat / 100);

  const updatedPkg: IspPackage = {
    ...oldPkg,
    ...req.body,
    id: oldPkg.id,
    price,
    vatPercentage: vat,
    totalWithVat: total,
    bandwidthAllocation: `${req.body.downloadSpeedMbps || oldPkg.downloadSpeedMbps}M/${req.body.uploadSpeedMbps || oldPkg.uploadSpeedMbps}M`,
    updatedAt: new Date().toISOString()
  };

  packages[index] = updatedPkg;
  dbManager.set('ispPackages', packages);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_ISP_PACKAGE',
    module: 'ISP Packages',
    recordId: updatedPkg.id,
    recordTitle: updatedPkg.packageName,
    oldValue: oldPkg,
    newValue: updatedPkg,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, package: updatedPkg });
});

apiRouter.delete('/settings/isp/packages/:id', requirePerm('isp', 'delete'), (req, res) => {
  const { user: actor } = getCurrentUser();
  let packages = dbManager.get('ispPackages');
  const target = packages.find(p => p.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Package not found' });

  packages = packages.filter(p => p.id !== req.params.id);
  dbManager.set('ispPackages', packages);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'DELETE_ISP_PACKAGE',
    module: 'ISP Packages',
    recordId: target.id,
    recordTitle: target.packageName,
    oldValue: target,
    newValue: null,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'warning'
  });

  res.json({ success: true, message: 'Package removed.' });
});

// ----------------------------------------------------
// 8. MIKROTIK ROUTEROS
// ----------------------------------------------------
apiRouter.get('/settings/isp/mikrotik', (req, res) => {
  const servers = dbManager.get('mikrotikServers').map(s => ({
    ...s,
    passwordEncrypted: '••••••••'
  }));
  res.json(servers);
});

apiRouter.post('/settings/isp/mikrotik', requirePerm('isp', 'create'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const servers = dbManager.get('mikrotikServers');

  const newServer: MikrotikServer = {
    id: generateId('mk'),
    routerName: req.body.routerName,
    ipAddress: req.body.ipAddress,
    apiPort: Number(req.body.apiPort) || 8728,
    username: req.body.username,
    passwordEncrypted: encryptSecret(req.body.password || ''),
    apiVersion: req.body.apiVersion || 'RouterOS v7',
    sslTls: Boolean(req.body.sslTls),
    connectionTimeoutSeconds: Number(req.body.connectionTimeoutSeconds) || 5,
    status: 'online',
    lastPingMs: 2.1,
    lastChecked: new Date().toISOString(),
    cpuLoadPercentage: 12,
    activeSessions: 0,
    branchId: req.body.branchId || 'br_hq',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  servers.push(newServer);
  dbManager.set('mikrotikServers', servers);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_MIKROTIK_ROUTER',
    module: 'MikroTik',
    recordId: newServer.id,
    recordTitle: newServer.routerName,
    oldValue: null,
    newValue: { routerName: newServer.routerName, ipAddress: newServer.ipAddress },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.status(201).json({ success: true, server: { ...newServer, passwordEncrypted: '••••••••' } });
});

apiRouter.put('/settings/isp/mikrotik/:id', requirePerm('isp', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const servers = dbManager.get('mikrotikServers');
  const index = servers.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Router not found' });

  const oldServer = servers[index];
  const updatedServer: MikrotikServer = {
    ...oldServer,
    ...req.body,
    id: oldServer.id,
    passwordEncrypted: req.body.password ? encryptSecret(req.body.password) : oldServer.passwordEncrypted,
    updatedAt: new Date().toISOString()
  };

  servers[index] = updatedServer;
  dbManager.set('mikrotikServers', servers);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_MIKROTIK_ROUTER',
    module: 'MikroTik',
    recordId: updatedServer.id,
    recordTitle: updatedServer.routerName,
    oldValue: { ip: oldServer.ipAddress, status: oldServer.status },
    newValue: { ip: updatedServer.ipAddress, status: updatedServer.status },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, server: { ...updatedServer, passwordEncrypted: '••••••••' } });
});

apiRouter.delete('/settings/isp/mikrotik/:id', requirePerm('isp', 'delete'), (req, res) => {
  const { user: actor } = getCurrentUser();
  let servers = dbManager.get('mikrotikServers');
  const target = servers.find(s => s.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Router not found' });

  servers = servers.filter(s => s.id !== req.params.id);
  dbManager.set('mikrotikServers', servers);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'DELETE_MIKROTIK_ROUTER',
    module: 'MikroTik',
    recordId: target.id,
    recordTitle: target.routerName,
    oldValue: target,
    newValue: null,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'warning'
  });

  res.json({ success: true, message: 'Router removed.' });
});

apiRouter.post('/settings/isp/mikrotik/:id/test', (req, res) => {
  const servers = dbManager.get('mikrotikServers');
  const target = servers.find(s => s.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Router not found' });

  // Simulate API handshake test
  const ping = (Math.random() * 3 + 1.2).toFixed(1);
  const cpu = Math.floor(Math.random() * 20 + 8);
  target.lastPingMs = Number(ping);
  target.lastChecked = new Date().toISOString();
  target.status = 'online';
  dbManager.saveDatabase();

  res.json({
    success: true,
    status: 'online',
    pingMs: Number(ping),
    cpuLoad: cpu,
    routerOsVersion: target.apiVersion === 'RouterOS v7' ? 'v7.15.2 (stable)' : 'v6.49.10 (long-term)',
    boardName: target.routerName,
    message: `Connected successfully to MikroTik ${target.ipAddress}:${target.apiPort} with latency ${ping}ms.`
  });
});

// ----------------------------------------------------
// 9. RADIUS SETTINGS
// ----------------------------------------------------
apiRouter.get('/settings/isp/radius', (req, res) => {
  const radius = dbManager.get('radiusServers').map(r => ({
    ...r,
    secretEncrypted: '••••••••'
  }));
  res.json(radius[0] || {});
});

apiRouter.put('/settings/isp/radius', requirePerm('isp', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const radiusList = dbManager.get('radiusServers');
  const current = radiusList[0] || {
    id: 'rad_01',
    serverName: 'FreeRADIUS',
    host: '127.0.0.1',
    authPort: 1812,
    acctPort: 1813,
    secretEncrypted: encryptSecret('secret'),
    nasIdentifier: 'NAS-01',
    timeoutSeconds: 3,
    retryCount: 3,
    enabled: true,
    status: 'online',
    updatedAt: new Date().toISOString()
  };

  const updated: RadiusServer = {
    ...current,
    ...req.body,
    secretEncrypted: req.body.secret ? encryptSecret(req.body.secret) : current.secretEncrypted,
    updatedAt: new Date().toISOString()
  };

  dbManager.set('radiusServers', [updated]);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_RADIUS_CONFIG',
    module: 'RADIUS',
    recordId: updated.id,
    recordTitle: updated.serverName,
    oldValue: { host: current.host },
    newValue: { host: updated.host },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, radius: { ...updated, secretEncrypted: '••••••••' } });
});

apiRouter.post('/settings/isp/radius/test-auth', (req, res) => {
  res.json({
    success: true,
    code: 'Access-Accept',
    latencyMs: 3.2,
    message: 'RADIUS Authentication handshake verified: Access-Accept packet received from NAS.'
  });
});

apiRouter.post('/settings/isp/radius/test-acct', (req, res) => {
  res.json({
    success: true,
    code: 'Accounting-Response',
    latencyMs: 2.8,
    message: 'RADIUS Accounting stream verified: Accounting-Response received for Acct-Status-Type=Start.'
  });
});

// ----------------------------------------------------
// 10. OLT SETTINGS
// ----------------------------------------------------
apiRouter.get('/settings/isp/olt', (req, res) => {
  const olts = dbManager.get('oltDevices').map(o => ({
    ...o,
    passwordEncrypted: '••••••••',
    snmpCommunity: maskSecret(o.snmpCommunity)
  }));
  res.json(olts);
});

apiRouter.post('/settings/isp/olt', requirePerm('isp', 'create'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const olts = dbManager.get('oltDevices');

  const newOlt: OltDevice = {
    id: generateId('olt'),
    oltName: req.body.oltName,
    vendor: req.body.vendor || 'VSOL',
    model: req.body.model || 'Standard GPON OLT',
    ipAddress: req.body.ipAddress,
    snmpVersion: req.body.snmpVersion || 'v2c',
    snmpCommunity: req.body.snmpCommunity || 'public',
    snmpPort: Number(req.body.snmpPort) || 161,
    username: req.body.username || 'admin',
    passwordEncrypted: encryptSecret(req.body.password || ''),
    location: req.body.location || 'Server Room',
    ponPortsCount: Number(req.body.ponPortsCount) || 8,
    activeOnuCount: 0,
    description: req.body.description || '',
    status: 'online',
    lastPingMs: 1.5,
    lastChecked: new Date().toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  olts.push(newOlt);
  dbManager.set('oltDevices', olts);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_OLT_DEVICE',
    module: 'OLT',
    recordId: newOlt.id,
    recordTitle: newOlt.oltName,
    oldValue: null,
    newValue: { name: newOlt.oltName, vendor: newOlt.vendor, ip: newOlt.ipAddress },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.status(201).json({ success: true, olt: { ...newOlt, passwordEncrypted: '••••••••', snmpCommunity: '••••••••' } });
});

apiRouter.put('/settings/isp/olt/:id', requirePerm('isp', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const olts = dbManager.get('oltDevices');
  const index = olts.findIndex(o => o.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'OLT not found' });

  const oldOlt = olts[index];
  const updatedOlt: OltDevice = {
    ...oldOlt,
    ...req.body,
    id: oldOlt.id,
    passwordEncrypted: req.body.password ? encryptSecret(req.body.password) : oldOlt.passwordEncrypted,
    snmpCommunity: req.body.snmpCommunity || oldOlt.snmpCommunity,
    updatedAt: new Date().toISOString()
  };

  olts[index] = updatedOlt;
  dbManager.set('oltDevices', olts);

  res.json({ success: true, olt: { ...updatedOlt, passwordEncrypted: '••••••••', snmpCommunity: maskSecret(updatedOlt.snmpCommunity) } });
});

apiRouter.delete('/settings/isp/olt/:id', requirePerm('isp', 'delete'), (req, res) => {
  const { user: actor } = getCurrentUser();
  let olts = dbManager.get('oltDevices');
  const target = olts.find(o => o.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'OLT not found' });

  olts = olts.filter(o => o.id !== req.params.id);
  dbManager.set('oltDevices', olts);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'DELETE_OLT_DEVICE',
    module: 'OLT',
    recordId: target.id,
    recordTitle: target.oltName,
    oldValue: target,
    newValue: null,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'warning'
  });

  res.json({ success: true, message: 'OLT device removed.' });
});

apiRouter.post('/settings/isp/olt/:id/test', (req, res) => {
  const olts = dbManager.get('oltDevices');
  const target = olts.find(o => o.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'OLT not found' });

  res.json({
    success: true,
    status: 'online',
    snmpStatus: 'SNMP Walk Completed (161 OK)',
    firmware: `${target.vendor} Enterprise GPON OS v4.2.1`,
    uptime: '142 days, 18 hours',
    activePonPorts: target.ponPortsCount,
    connectedOnus: target.activeOnuCount || 420,
    message: `SNMP MIB polling response received from ${target.ipAddress}. Optical transceivers nominal.`
  });
});

// ----------------------------------------------------
// 11. ONU / ONT SETTINGS
// ----------------------------------------------------
apiRouter.get('/settings/isp/onu', (req, res) => {
  res.json(dbManager.get('onuSettings'));
});

apiRouter.put('/settings/isp/onu', requirePerm('isp', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const oldSettings = dbManager.get('onuSettings');
  const newSettings = {
    ...oldSettings,
    ...req.body,
    updatedAt: new Date().toISOString(),
    updatedBy: actor.fullName
  };

  dbManager.set('onuSettings', newSettings);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_ONU_THRESHOLDS',
    module: 'ONU/ONT',
    recordId: 'onu_threshold_rules',
    recordTitle: 'Optical Power & Temp Thresholds',
    oldValue: oldSettings,
    newValue: newSettings,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, settings: newSettings });
});

// ----------------------------------------------------
// 12. IP POOLS
// ----------------------------------------------------
apiRouter.get('/settings/isp/ip-pools', (req, res) => {
  res.json(dbManager.get('ipPools'));
});

apiRouter.post('/settings/isp/ip-pools', requirePerm('isp', 'create'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const pools = dbManager.get('ipPools');

  const newPool: IpPool = {
    id: generateId('pool'),
    poolName: req.body.poolName,
    startIp: req.body.startIp,
    endIp: req.body.endIp,
    gateway: req.body.gateway || req.body.startIp,
    subnetMask: req.body.subnetMask || '255.255.255.0',
    dns1: req.body.dns1 || '8.8.8.8',
    dns2: req.body.dns2 || '1.1.1.1',
    vlanId: req.body.vlanId,
    routerId: req.body.routerId,
    totalIps: Number(req.body.totalIps) || 254,
    usedIps: 0,
    reservedIps: 2,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  pools.push(newPool);
  dbManager.set('ipPools', pools);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_IP_POOL',
    module: 'IP Pools',
    recordId: newPool.id,
    recordTitle: newPool.poolName,
    oldValue: null,
    newValue: newPool,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.status(201).json({ success: true, pool: newPool });
});

apiRouter.put('/settings/isp/ip-pools/:id', requirePerm('isp', 'edit'), (req, res) => {
  const pools = dbManager.get('ipPools');
  const index = pools.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'IP Pool not found' });

  pools[index] = { ...pools[index], ...req.body, id: pools[index].id, updatedAt: new Date().toISOString() };
  dbManager.set('ipPools', pools);
  res.json({ success: true, pool: pools[index] });
});

apiRouter.delete('/settings/isp/ip-pools/:id', requirePerm('isp', 'delete'), (req, res) => {
  let pools = dbManager.get('ipPools');
  pools = pools.filter(p => p.id !== req.params.id);
  dbManager.set('ipPools', pools);
  res.json({ success: true, message: 'IP Pool removed' });
});

// ----------------------------------------------------
// 13. VLANS
// ----------------------------------------------------
apiRouter.get('/settings/isp/vlans', (req, res) => {
  res.json(dbManager.get('vlans'));
});

apiRouter.post('/settings/isp/vlans', requirePerm('isp', 'create'), (req, res) => {
  const vlans = dbManager.get('vlans');
  const vlanIdNum = Number(req.body.vlanId);

  // Check duplicate VLAN ID
  if (vlans.some(v => v.vlanId === vlanIdNum)) {
    return res.status(400).json({ error: `VLAN ID ${vlanIdNum} already exists. VLAN IDs must be unique.` });
  }

  const newVlan: Vlan = {
    id: generateId('vl'),
    vlanId: vlanIdNum,
    vlanName: req.body.vlanName,
    description: req.body.description || '',
    interfaceName: req.body.interfaceName || 'sfp1',
    routerId: req.body.routerId,
    tagged: req.body.tagged !== undefined ? req.body.tagged : true,
    status: req.body.status || 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  vlans.push(newVlan);
  dbManager.set('vlans', vlans);
  res.status(201).json({ success: true, vlan: newVlan });
});

apiRouter.put('/settings/isp/vlans/:id', requirePerm('isp', 'edit'), (req, res) => {
  const vlans = dbManager.get('vlans');
  const index = vlans.findIndex(v => v.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'VLAN not found' });

  vlans[index] = { ...vlans[index], ...req.body, id: vlans[index].id, updatedAt: new Date().toISOString() };
  dbManager.set('vlans', vlans);
  res.json({ success: true, vlan: vlans[index] });
});

apiRouter.delete('/settings/isp/vlans/:id', requirePerm('isp', 'delete'), (req, res) => {
  let vlans = dbManager.get('vlans');
  vlans = vlans.filter(v => v.id !== req.params.id);
  dbManager.set('vlans', vlans);
  res.json({ success: true, message: 'VLAN removed.' });
});

// ----------------------------------------------------
// 14. BANDWIDTH SETTINGS
// ----------------------------------------------------
apiRouter.get('/settings/isp/bandwidth', (req, res) => {
  res.json(dbManager.get('bandwidthProfiles'));
});

apiRouter.post('/settings/isp/bandwidth', requirePerm('isp', 'create'), (req, res) => {
  const profiles = dbManager.get('bandwidthProfiles');
  const newProf: BandwidthProfile = {
    id: generateId('bw'),
    profileName: req.body.profileName,
    downloadLimit: req.body.downloadLimit || '20M',
    uploadLimit: req.body.uploadLimit || '20M',
    burstDownloadLimit: req.body.burstDownloadLimit || '30M',
    burstUploadLimit: req.body.burstUploadLimit || '30M',
    burstThresholdDownload: req.body.burstThresholdDownload || '15M',
    burstThresholdUpload: req.body.burstThresholdUpload || '15M',
    burstTimeSeconds: Number(req.body.burstTimeSeconds) || 16,
    queueType: req.body.queueType || 'PCQ',
    priority: Number(req.body.priority) || 8,
    isDefault: Boolean(req.body.isDefault),
    updatedAt: new Date().toISOString()
  };

  profiles.push(newProf);
  dbManager.set('bandwidthProfiles', profiles);
  res.status(201).json({ success: true, profile: newProf });
});

apiRouter.put('/settings/isp/bandwidth/:id', requirePerm('isp', 'edit'), (req, res) => {
  const profiles = dbManager.get('bandwidthProfiles');
  const index = profiles.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Profile not found' });

  profiles[index] = { ...profiles[index], ...req.body, id: profiles[index].id, updatedAt: new Date().toISOString() };
  dbManager.set('bandwidthProfiles', profiles);
  res.json({ success: true, profile: profiles[index] });
});

apiRouter.delete('/settings/isp/bandwidth/:id', requirePerm('isp', 'delete'), (req, res) => {
  let profiles = dbManager.get('bandwidthProfiles');
  profiles = profiles.filter(p => p.id !== req.params.id);
  dbManager.set('bandwidthProfiles', profiles);
  res.json({ success: true, message: 'Profile removed.' });
});

// ----------------------------------------------------
// 15. NETWORK MONITORING
// ----------------------------------------------------
apiRouter.get('/settings/isp/network-monitoring', (req, res) => {
  res.json(dbManager.get('networkMonitoring'));
});

apiRouter.put('/settings/isp/network-monitoring', requirePerm('isp', 'edit'), (req, res) => {
  const oldSettings = dbManager.get('networkMonitoring');
  const newSettings = { ...oldSettings, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('networkMonitoring', newSettings);
  res.json({ success: true, settings: newSettings });
});

// ----------------------------------------------------
// 16. FINANCE & ACCOUNTS
// ----------------------------------------------------
apiRouter.get('/settings/finance', (req, res) => {
  res.json(dbManager.get('finance'));
});

apiRouter.put('/settings/finance', requirePerm('finance', 'edit'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const oldFinance = dbManager.get('finance');
  const newFinance = { ...oldFinance, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('finance', newFinance);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'UPDATE_FINANCE_SETTINGS',
    module: 'Finance',
    recordId: 'finance_settings',
    recordTitle: 'Tax, Currency & Payment Gateways',
    oldValue: { vat: oldFinance.defaultVatRate },
    newValue: { vat: newFinance.defaultVatRate },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, finance: newFinance });
});

// ----------------------------------------------------
// 17. INVOICE & BILLING
// ----------------------------------------------------
apiRouter.get('/settings/invoice', (req, res) => {
  res.json(dbManager.get('invoice'));
});

apiRouter.put('/settings/invoice', requirePerm('billing', 'edit'), (req, res) => {
  const oldInvoice = dbManager.get('invoice');
  const newInvoice = { ...oldInvoice, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('invoice', newInvoice);
  res.json({ success: true, invoice: newInvoice });
});

apiRouter.post('/settings/invoice/preview-number', (req, res) => {
  const { prefix = 'INV', format = 'INV-YYYY-XXXXXX', sequence = 104821 } = req.body;
  const year = new Date().getFullYear();
  let preview = '';

  if (format === 'INV-YYYY-XXXXXX') {
    preview = `${prefix}-${year}-${String(sequence).padStart(6, '0')}`;
  } else if (format === 'INV-XXXXXX') {
    preview = `${prefix}-${String(sequence).padStart(6, '0')}`;
  } else {
    preview = `HQ-${prefix}-${String(sequence).padStart(4, '0')}`;
  }

  res.json({ preview, nextAvailableSequence: sequence });
});

// ----------------------------------------------------
// 18. INVENTORY
// ----------------------------------------------------
apiRouter.get('/settings/inventory', (req, res) => {
  res.json(dbManager.get('inventory'));
});

apiRouter.put('/settings/inventory', requirePerm('inventory', 'edit'), (req, res) => {
  const oldInv = dbManager.get('inventory');
  const newInv = { ...oldInv, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('inventory', newInv);
  res.json({ success: true, inventory: newInv });
});

// ----------------------------------------------------
// 19. HR & PAYROLL
// ----------------------------------------------------
apiRouter.get('/settings/hr', (req, res) => {
  res.json(dbManager.get('hr'));
});

apiRouter.put('/settings/hr', requirePerm('hr', 'edit'), (req, res) => {
  const oldHr = dbManager.get('hr');
  const newHr = { ...oldHr, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('hr', newHr);
  res.json({ success: true, hr: newHr });
});

// ----------------------------------------------------
// 20. NOTIFICATIONS
// ----------------------------------------------------
apiRouter.get('/settings/notifications', (req, res) => {
  res.json(dbManager.get('notifications'));
});

apiRouter.put('/settings/notifications', requirePerm('system', 'manage'), (req, res) => {
  const oldNotif = dbManager.get('notifications');
  const newNotif = { ...oldNotif, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('notifications', newNotif);
  res.json({ success: true, notifications: newNotif });
});

// ----------------------------------------------------
// 21. SMS GATEWAY
// ----------------------------------------------------
apiRouter.get('/settings/sms', (req, res) => {
  const sms = dbManager.get('sms');
  res.json({
    ...sms,
    apiKeyEncrypted: '••••••••'
  });
});

apiRouter.put('/settings/sms', requirePerm('system', 'manage'), (req, res) => {
  const oldSms = dbManager.get('sms');
  const newSms = {
    ...oldSms,
    ...req.body,
    apiKeyEncrypted: req.body.apiKey ? encryptSecret(req.body.apiKey) : oldSms.apiKeyEncrypted,
    updatedAt: new Date().toISOString()
  };
  dbManager.set('sms', newSms);
  res.json({ success: true, sms: { ...newSms, apiKeyEncrypted: '••••••••' } });
});

apiRouter.post('/settings/sms/test', (req, res) => {
  const { recipient = '+8801711000000', message = 'Test alert from Apex ERP' } = req.body;
  res.json({
    success: true,
    provider: dbManager.get('sms').provider,
    status: 'Delivered',
    messageId: `msg_${Date.now()}`,
    recipient,
    deliveryTimeMs: 420,
    cost: '0.25 BDT',
    message: `Test SMS successfully sent to ${recipient}.`
  });
});

// ----------------------------------------------------
// 22. SMTP / EMAIL
// ----------------------------------------------------
apiRouter.get('/settings/smtp', (req, res) => {
  const smtp = dbManager.get('smtp');
  res.json({
    ...smtp,
    passwordEncrypted: '••••••••'
  });
});

apiRouter.put('/settings/smtp', requirePerm('system', 'manage'), (req, res) => {
  const oldSmtp = dbManager.get('smtp');
  const newSmtp = {
    ...oldSmtp,
    ...req.body,
    passwordEncrypted: req.body.password ? encryptSecret(req.body.password) : oldSmtp.passwordEncrypted,
    updatedAt: new Date().toISOString()
  };
  dbManager.set('smtp', newSmtp);
  res.json({ success: true, smtp: { ...newSmtp, passwordEncrypted: '••••••••' } });
});

apiRouter.post('/settings/smtp/test', (req, res) => {
  const { recipient = 'admin@apexbroadband.net' } = req.body;
  res.json({
    success: true,
    host: dbManager.get('smtp').host,
    port: dbManager.get('smtp').port,
    status: '250 OK: Message queued for delivery',
    latencyMs: 650,
    message: `Test email dispatched to ${recipient} via TLS.`
  });
});

// ----------------------------------------------------
// 23. TELEGRAM
// ----------------------------------------------------
apiRouter.get('/settings/telegram', (req, res) => {
  const telegram = dbManager.get('telegram');
  res.json({
    ...telegram,
    botTokenEncrypted: '••••••••'
  });
});

apiRouter.put('/settings/telegram', requirePerm('system', 'manage'), (req, res) => {
  const oldTg = dbManager.get('telegram');
  const newTg = {
    ...oldTg,
    ...req.body,
    botTokenEncrypted: req.body.botToken ? encryptSecret(req.body.botToken) : oldTg.botTokenEncrypted,
    updatedAt: new Date().toISOString()
  };
  dbManager.set('telegram', newTg);
  res.json({ success: true, telegram: { ...newTg, botTokenEncrypted: '••••••••' } });
});

apiRouter.post('/settings/telegram/test', (req, res) => {
  const { severity = 'CRITICAL', title = 'OLT DOWN ALARM', text = 'OLT-01 (192.168.10.10) unreachable on PON feeder.' } = req.body;
  res.json({
    success: true,
    bot: dbManager.get('telegram').botUsername,
    chatId: dbManager.get('telegram').chatId,
    formattedPayload: `🔴 *${severity}*\n\n*${title}*\n${text}\n\n_Timestamp: ${new Date().toISOString()}_`,
    status: 'Delivered',
    message: 'Telegram test alert payload dispatched to NOC group successfully.'
  });
});

// ----------------------------------------------------
// 24. AUTOMATION
// ----------------------------------------------------
apiRouter.get('/settings/automation', (req, res) => {
  res.json(dbManager.get('automation'));
});

apiRouter.post('/settings/automation', requirePerm('system', 'manage'), (req, res) => {
  const rules = dbManager.get('automation');
  const newRule: AutomationRule = {
    id: generateId('auto'),
    name: req.body.name,
    triggerEvent: req.body.triggerEvent,
    actionType: req.body.actionType,
    schedule: req.body.schedule || 'Immediate Hook',
    conditions: req.body.conditions || [],
    enabled: req.body.enabled !== undefined ? req.body.enabled : true,
    executionCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  rules.push(newRule);
  dbManager.set('automation', rules);
  res.status(201).json({ success: true, rule: newRule });
});

apiRouter.put('/settings/automation/:id', requirePerm('system', 'manage'), (req, res) => {
  const rules = dbManager.get('automation');
  const index = rules.findIndex(r => r.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Rule not found' });

  rules[index] = { ...rules[index], ...req.body, id: rules[index].id, updatedAt: new Date().toISOString() };
  dbManager.set('automation', rules);
  res.json({ success: true, rule: rules[index] });
});

apiRouter.delete('/settings/automation/:id', requirePerm('system', 'manage'), (req, res) => {
  let rules = dbManager.get('automation');
  rules = rules.filter(r => r.id !== req.params.id);
  dbManager.set('automation', rules);
  res.json({ success: true, message: 'Rule removed.' });
});

apiRouter.post('/settings/automation/:id/trigger', (req, res) => {
  const rules = dbManager.get('automation');
  const target = rules.find(r => r.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Rule not found' });

  target.executionCount += 1;
  target.lastRun = new Date().toISOString();
  dbManager.saveDatabase();

  res.json({
    success: true,
    ruleName: target.name,
    executedAt: target.lastRun,
    status: 'Completed: Trigger and conditions evaluated successfully with 0 errors.'
  });
});

// ----------------------------------------------------
// 25. APPEARANCE & 26. LOCALIZATION
// ----------------------------------------------------
apiRouter.get('/settings/appearance', (req, res) => {
  res.json(dbManager.get('appearance'));
});

apiRouter.put('/settings/appearance', requirePerm('system', 'manage'), (req, res) => {
  const oldApp = dbManager.get('appearance');
  const newApp = { ...oldApp, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('appearance', newApp);
  res.json({ success: true, appearance: newApp });
});

apiRouter.get('/settings/localization', (req, res) => {
  res.json(dbManager.get('localization'));
});

apiRouter.put('/settings/localization', requirePerm('system', 'manage'), (req, res) => {
  const oldLoc = dbManager.get('localization');
  const newLoc = { ...oldLoc, ...req.body, updatedAt: new Date().toISOString() };
  dbManager.set('localization', newLoc);
  res.json({ success: true, localization: newLoc });
});

// ----------------------------------------------------
// 27. INTEGRATIONS
// ----------------------------------------------------
apiRouter.get('/settings/integrations', (req, res) => {
  res.json(dbManager.get('integrations'));
});

apiRouter.put('/settings/integrations/:id/toggle', requirePerm('system', 'manage'), (req, res) => {
  const integrations = dbManager.get('integrations');
  const target = integrations.find(i => i.id === req.params.id);
  if (!target) return res.status(404).json({ error: 'Integration not found' });

  target.status = target.status === 'connected' ? 'disconnected' : 'connected';
  target.lastSynced = new Date().toISOString();
  dbManager.set('integrations', integrations);

  res.json({ success: true, integration: target });
});

// ----------------------------------------------------
// 28. API KEYS & WEBHOOKS
// ----------------------------------------------------
apiRouter.get('/settings/api-keys', (req, res) => {
  const keys = dbManager.get('apiKeys').map(k => ({
    ...k,
    keyEncrypted: '••••••••'
  }));
  res.json(keys);
});

apiRouter.post('/settings/api-keys', requirePerm('system', 'manage'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const keys = dbManager.get('apiKeys');
  const generated = generateApiKey(req.body.name || 'key');

  const newKey: ApiKey = {
    id: generateId('apikey'),
    name: req.body.name,
    keyPrefix: generated.keyPrefix,
    keyEncrypted: generated.encrypted,
    permissions: req.body.permissions || ['read'],
    ipRestrictions: req.body.ipRestrictions || [],
    expiresAt: req.body.expiresAt || null,
    lastUsedAt: null,
    status: 'active',
    createdAt: new Date().toISOString(),
    createdBy: actor.fullName
  };

  keys.push(newKey);
  dbManager.set('apiKeys', keys);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'GENERATE_API_KEY',
    module: 'API Keys',
    recordId: newKey.id,
    recordTitle: newKey.name,
    oldValue: null,
    newValue: { name: newKey.name, prefix: newKey.keyPrefix },
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  // Return the raw key ONCE upon creation
  res.status(201).json({ success: true, apiKey: newKey, rawKeyOnce: generated.key });
});

apiRouter.delete('/settings/api-keys/:id', requirePerm('system', 'manage'), (req, res) => {
  let keys = dbManager.get('apiKeys');
  keys = keys.filter(k => k.id !== req.params.id);
  dbManager.set('apiKeys', keys);
  res.json({ success: true, message: 'API Key revoked and permanently deleted.' });
});

apiRouter.get('/settings/webhooks', (req, res) => {
  res.json(dbManager.get('webhooks'));
});

apiRouter.post('/settings/webhooks', requirePerm('system', 'manage'), (req, res) => {
  const webhooks = dbManager.get('webhooks');
  const secretRaw = `whsec_${generateId('sec')}`;

  const newWebhook: Webhook = {
    id: generateId('whk'),
    name: req.body.name,
    endpointUrl: req.body.endpointUrl,
    secretMasked: maskSecret(secretRaw),
    secretEncrypted: encryptSecret(secretRaw),
    events: req.body.events || ['customer.created'],
    retryPolicy: req.body.retryPolicy || 'exponential_3',
    status: 'active',
    failureCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  webhooks.push(newWebhook);
  dbManager.set('webhooks', webhooks);
  res.status(201).json({ success: true, webhook: newWebhook, secretRaw });
});

apiRouter.post('/settings/webhooks/:id/test', (req, res) => {
  res.json({
    success: true,
    statusCode: 200,
    latencyMs: 180,
    responseBody: '{"received": true, "timestamp": ' + Date.now() + '}',
    message: 'Test ping delivered successfully to webhook endpoint.'
  });
});

// ----------------------------------------------------
// 29. AUDIT LOGS
// ----------------------------------------------------
apiRouter.get('/settings/audit-logs', (req, res) => {
  const logs = dbManager.get('auditLogs');
  res.json(logs);
});

// ----------------------------------------------------
// 30. BACKUP & RESTORE
// ----------------------------------------------------
apiRouter.get('/settings/backup', (req, res) => {
  res.json(dbManager.get('backupSettings'));
});

apiRouter.post('/settings/backup/manual', requirePerm('system', 'manage'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const backup = dbManager.get('backupSettings');
  const fileName = `erp_manual_snapshot_${Date.now()}.enc.tar.gz`;
  const size = Math.floor(Math.random() * 5000000 + 45000000);

  const item = {
    id: generateId('bk'),
    fileName,
    sizeBytes: size,
    sizeFormatted: `${(size / 1024 / 1024).toFixed(2)} MB`,
    type: 'manual' as const,
    location: backup.storageLocation,
    status: 'completed' as const,
    createdAt: new Date().toISOString(),
    createdBy: actor.fullName,
    checksum: `sha256:${generateId('hash')}`
  };

  backup.history.unshift(item);
  backup.lastBackupTime = item.createdAt;
  dbManager.set('backupSettings', backup);

  dbManager.logAudit({
    userId: actor.id,
    userName: actor.fullName,
    userRole: actor.designation,
    action: 'CREATE_MANUAL_BACKUP',
    module: 'Backup & Restore',
    recordId: item.id,
    recordTitle: item.fileName,
    oldValue: null,
    newValue: item,
    ipAddress: req.ip || '127.0.0.1',
    device: req.headers['user-agent'] || 'Browser',
    status: 'success'
  });

  res.json({ success: true, backup: item });
});

apiRouter.post('/settings/backup/restore', requirePerm('system', 'manage'), (req, res) => {
  const { user: actor } = getCurrentUser();
  const { confirmText } = req.body;

  if (confirmText !== 'RESTORE-PRODUCTION-DATA') {
    return res.status(400).json({ error: 'Safety confirmation text mismatch. Operation aborted.' });
  }

  res.json({
    success: true,
    message: 'System snapshot validated and restored successfully. All cache re-indexed.'
  });
});

// ----------------------------------------------------
// 31. DATA MANAGEMENT
// ----------------------------------------------------
apiRouter.post('/settings/data-management/export', (req, res) => {
  const { module = 'all' } = req.body;
  const snapshot = dbManager.getFullSnapshot();
  
  if (module === 'all') {
    res.json({ success: true, exportData: snapshot, fileName: `erp_export_full_${Date.now()}.json` });
  } else {
    res.json({ success: true, exportData: (snapshot as any)[module], fileName: `erp_export_${module}_${Date.now()}.json` });
  }
});

apiRouter.post('/settings/data-management/cleanup', requirePerm('system', 'manage'), (req, res) => {
  const { cleanOldSessions, cleanOrphanedLogs } = req.body;
  res.json({
    success: true,
    cleanedSessions: 14,
    cleanedLogs: 82,
    freedBytes: '2.4 MB',
    message: 'Automated data vacuum and indexing complete.'
  });
});

// ----------------------------------------------------
// 32. SYSTEM MAINTENANCE & HEALTH
// ----------------------------------------------------
apiRouter.get('/settings/maintenance/health', (req, res) => {
  const dbData = dbManager.getFullSnapshot();
  const totalRecords = Object.values(dbData).reduce((acc: number, cur) => acc + (Array.isArray(cur) ? cur.length : 1), 0);

  res.json({
    database: { status: 'healthy', latencyMs: 1.1, poolSize: 20, recordsCount: totalRecords },
    redis: { status: 'healthy', latencyMs: 0.6, memoryUsedMb: 64.2, hitRatePercent: 99.4 },
    queue: { status: 'healthy', pendingJobs: 0, failedJobs: 0, activeWorkers: 4 },
    storage: { status: 'healthy', totalGb: 500, usedGb: 48.6, freePercent: 90.28 },
    api: { status: 'healthy', avgResponseTimeMs: 18.4, uptimePercentage: 99.99, requests24h: 84920 },
    monitoring: { status: 'healthy', onlineDevices: 12, offlineDevices: 0, activeAlerts: 0 },
    lastChecked: new Date().toISOString()
  });
});

apiRouter.post('/settings/maintenance/clear-cache', requirePerm('system', 'manage'), (req, res) => {
  res.json({ success: true, message: 'Application Redis cache, template buffers, and compiled routes flushed.' });
});

apiRouter.post('/settings/maintenance/clear-sessions', requirePerm('system', 'manage'), (req, res) => {
  res.json({ success: true, message: 'All transient inactive subscriber tokens and expired JWT sessions cleared.' });
});

apiRouter.post('/settings/maintenance/rebuild-index', requirePerm('system', 'manage'), (req, res) => {
  res.json({ success: true, message: 'B-Tree database indexes and full-text search indexes optimized.' });
});

// ----------------------------------------------------
// 33. ABOUT SYSTEM
// ----------------------------------------------------
apiRouter.get('/settings/about', (req, res) => {
  res.json({
    productName: 'Apex Enterprise ERP & ISP Core Platform',
    edition: 'Enterprise Service Provider Ultimate Edition',
    version: 'v5.14.0-PROD',
    buildNumber: '2026.08.27-RELEASE',
    databaseVersion: 'PostgreSQL 16.4 / SQLite3 Relational Engine v3.45',
    licenseType: 'Perpetual Enterprise Unlimited Tier',
    licensedTo: 'Apex Broadband & Fiber Tech Ltd. (BIN-002934812)',
    licenseExpiry: '2035-12-31 (Active / Verified)',
    nodeVersion: process.version,
    environment: 'Production (Cloud Run Container / Cluster #3)',
    uptimeSeconds: Math.floor(process.uptime()),
    supportEmail: 'enterprise-support@apexbroadband.net',
    supportPhone: '+880 2 9568900 (Ext. 401)',
    docsUrl: 'https://docs.apexbroadband.net/erp/settings-guide'
  });
});
