# Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **User Isolation & PII Protection**: A user profile at `/users/{userId}` may only be read by its owner (`request.auth.uid == userId`) or the verified admin (`request.auth.token.email_verified == true && request.auth.token.email == 'help@bevan.legal'`). Listing `/users` is restricted exclusively to the verified admin.
2. **Self-Registration Integrity**: On `create` of `/users/{userId}`, `uid` must equal `userId` and `request.auth.uid`, `email` must match `request.auth.token.email`, `role` must be `'user'`, `status` must be `'active'`, and `dateJoined` / `updatedAt` must equal `request.time`.
3. **Immutable Fields & Privilege Escalation Prevention**: Users can never modify `uid`, `email`, `dateJoined`, `role`, or `status`. Regular users (only if `email_verified == true` and `status == 'active'`) may only update `fullName`, `phoneNumber`, and `updatedAt`.
4. **Admin Authority**: Only verified `help@bevan.legal` can list all users, edit any user's `fullName` / `phoneNumber`, or update a user's `status` between `'active'` and `'deactivated'`.
5. **Deactivation Lockout (Master Gate)**: All reads and writes to `/users/{userId}/accounts/{accountId}` and `/users/{userId}/transfers/{transferId}` check `get(/databases/$(database)/documents/users/$(userId)).data.status == 'active'`, so deactivating a user immediately revokes access to their data at the database layer.
6. **Email Verification Gate**: All profile edits and all subcollection reads/writes require `request.auth.token.email_verified == true` (unless performed by the verified admin).
7. **Transfer Lifecycle**: Transfers must be created with `status == 'On Hold – Security Verification Required'`, positive `amount`, existing `fromAccountId`, and server timestamps. Transitions are strictly constrained:
   - `On Hold – Security Verification Required` -> `Initiating` | `Cancelled`
   - `Initiating` -> `Completed` | `Cancelled` | `Failed`
   - Terminal states (`Completed`, `Cancelled`, `Failed`) cannot be modified.

## 2. The "Dirty Dozen" Attack Payloads (All Must Return PERMISSION_DENIED)
1. **Self-Assigned Admin Role on Create**: User creates `/users/{uid}` with `{"role": "admin", "status": "active", ...}`.
2. **Self-Reactivation When Deactivated**: Deactivated user updates `/users/{uid}` with `{"status": "active", "updatedAt": request.time}`.
3. **Role Escalation on Update**: Active user updates `/users/{uid}` with `{"role": "admin", "updatedAt": request.time}`.
4. **Cross-User Profile Read**: User A runs `get(/users/{userB})` or `list(/users)`.
5. **Cross-User Profile Update**: User A updates `/users/{userB}` with `{"fullName": "Hacked"}`.
6. **Spoofed Unverified Admin**: User signs up with `help@bevan.legal` where `email_verified == false` and tries `list(/users)`.
7. **Shadow / Ghost Field Injection**: User creates or updates `/users/{uid}` with extra field `{"isVerified": true}`.
8. **Deactivated User Reading Accounts/Transfers**: User with `status == 'deactivated'` reads `/users/{uid}/accounts/inv-acc` or lists `/users/{uid}/transfers`.
9. **Unverified User Writing Data**: User with `email_verified == false` tries to create `/users/{uid}/accounts/inv-acc` or update `/users/{uid}`.
10. **ID Poisoning**: Attacker targets `/users/{uid}/transfers/{1.5KB_junk_id}` or `invalid$id!`.
11. **Value Poisoning on Update**: Active user updates `/users/{uid}` with `{"fullName": 12345}` or a 500-char `phoneNumber`.
12. **Transfer State Shortcutting / Terminal Unlock**: User creates a transfer directly with `status: "Completed"`, or mutates a `"Cancelled"` transfer back to `"Initiating"`.
