import crypto from 'crypto';
import { AuditLog, Role } from './types.js';

// Secret key for AES-256-GCM encryption of stored credentials
const ENCRYPTION_KEY = process.env.ERP_ENCRYPTION_KEY 
  ? crypto.createHash('sha256').update(process.env.ERP_ENCRYPTION_KEY).digest()
  : crypto.createHash('sha256').update('enterprise-erp-default-secret-salt-2026').digest();

const IV_LENGTH = 12; // Standard for GCM

export function encryptSecret(plainText: string): string {
  if (!plainText) return '';
  // If already prefixed with enc:, return as is
  if (plainText.startsWith('enc:')) return plainText;
  
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
  
  let encrypted = cipher.update(plainText, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  
  return `enc:${iv.toString('hex')}:${authTag}:${encrypted}`;
}

export function decryptSecret(encryptedData: string): string {
  if (!encryptedData || !encryptedData.startsWith('enc:')) return encryptedData || '';
  
  try {
    const parts = encryptedData.split(':');
    if (parts.length !== 4) return '';
    
    const iv = Buffer.from(parts[1], 'hex');
    const authTag = Buffer.from(parts[2], 'hex');
    const encrypted = parts[3];
    
    const decipher = crypto.createDecipheriv('aes-256-gcm', ENCRYPTION_KEY, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (err) {
    console.error('Decryption failed:', err);
    return '••••••••';
  }
}

export function maskSecret(val: string): string {
  if (!val) return '';
  if (val.startsWith('enc:')) return '••••••••••••';
  if (val.length <= 4) return '••••';
  if (val.length <= 8) return val.slice(0, 2) + '••••' + val.slice(-2);
  return val.slice(0, 3) + '••••••••' + val.slice(-3);
}

export function hashPassword(password: string, salt = 'erp_salt_2026'): string {
  return crypto.createHash('sha256').update(password + salt).digest('hex');
}

export function verifyPassword(password: string, hash: string, salt = 'erp_salt_2026'): boolean {
  return hashPassword(password, salt) === hash;
}

export function generateId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
}

export function generateApiKey(name: string): { key: string; keyPrefix: string; encrypted: string } {
  const rawKey = `erp_${name.toLowerCase().replace(/[^a-z0-9]/g, '')}_${crypto.randomBytes(24).toString('hex')}`;
  const keyPrefix = rawKey.substring(0, 10) + '...';
  const encrypted = encryptSecret(rawKey);
  return { key: rawKey, keyPrefix, encrypted };
}

// Module-level Permission Matrix
export const MODULE_ACTIONS = ['view', 'create', 'edit', 'delete', 'approve', 'export', 'import', 'manage', 'settings'] as const;

export function hasPermission(role: Role | undefined, moduleKey: string, action: string): boolean {
  if (!role) return false;
  if (role.name === 'Super Admin' || role.name === 'Admin') return true;
  
  const modulePerms = role.permissions[moduleKey] || role.permissions['*'];
  if (!modulePerms) return false;
  if (modulePerms.includes('*') || modulePerms.includes('all') || modulePerms.includes('manage')) return true;
  return modulePerms.includes(action.toLowerCase());
}

export function computeDiff(oldObj: any, newObj: any): { oldVal: any; newVal: any } {
  if (!oldObj || !newObj) return { oldVal: oldObj, newVal: newObj };
  
  const diffOld: Record<string, any> = {};
  const diffNew: Record<string, any> = {};
  
  const allKeys = Array.from(new Set([...Object.keys(oldObj), ...Object.keys(newObj)]));
  for (const key of allKeys) {
    if (['updatedAt', 'updatedBy', 'createdAt'].includes(key)) continue;
    
    // Mask sensitive fields in diff
    const isSensitive = /password|secret|token|apiKey|key/i.test(key);
    
    const val1 = oldObj[key];
    const val2 = newObj[key];
    
    if (JSON.stringify(val1) !== JSON.stringify(val2)) {
      diffOld[key] = isSensitive ? '••••••••' : val1;
      diffNew[key] = isSensitive ? '••••••••' : val2;
    }
  }
  
  return { oldVal: diffOld, newVal: diffNew };
}
