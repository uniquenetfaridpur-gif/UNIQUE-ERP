# Security Specification & Threat Model

## 1. Data Invariants
- **Identity Integrity**: User profile writes (`/users/{userId}`) can only be performed by the authenticated user whose `request.auth.uid == userId` or an authenticated administrator verified via admin records.
- **Audit Immutability**: Audit logs (`/audit_logs/{logId}`) are strictly write-once and cannot be updated or deleted by any client under any circumstance.
- **Session Protection**: A user session (`/sessions/{sessionId}`) belongs strictly to the session owner (`resource.data.userId == request.auth.uid`), preventing session cross-hijacking or malicious token tampering.
- **Strict Size Limits**: All string inputs are bounded by explicit `.size()` constraints to prevent denial-of-wallet and memory exhaustion attacks.
- **No Blanket Reads**: All list queries enforce resource attribute validation (`resource.data.userId == request.auth.uid` or admin verification) rather than trusting client-side where filters.

## 2. The "Dirty Dozen" Threat Payloads
1. **Shadow Field Injection**: Adding an unvetted `isAdmin: true` or `roleId: 'super_admin'` property to a user profile update.
2. **Identity Spoofing**: An authenticated user attempting to create or update `/users/usr_other` with `request.auth.uid == 'usr_attacker'`.
3. **Session Hijacking**: An attacker attempting to update or read another operator's `/sessions/sess_victim`.
4. **Audit Trail Tampering**: Modifying or truncating historical entries in `/audit_logs/{logId}`.
5. **Denial-of-Wallet Payload**: Injecting a 2MB string into a `fullName` or `details` field.
6. **Path Traversal / ID Poisoning**: Using malicious document IDs like `../../admins` or non-alphanumeric junk strings.
7. **Unverified Email Privilege Escalation**: User claiming verified status when `request.auth.token.email_verified == false`.
8. **Client Timestamp Forgery**: Supplying client-generated historical `createdAt` timestamps instead of `request.time`.
9. **Status Transition Bypass**: Bypassing allowed status states (e.g. Setting `status: 'super_god_mode'`).
10. **Anonymous Write Attack**: Unauthenticated actor attempting to write to `/company/comp_001`.
11. **Bulk Data Scraping**: Issuing unbounded list queries across all users without ownership filters.
12. **Orphaned Subcollection Injection**: Writing child records without parent relational validation.

## 3. Test Runner Coverage
All 12 malicious payloads must be blocked with `PERMISSION_DENIED` by the hardened `firestore.rules` engine.
