# Security Specification — YachtRacing Timer Licensing (Firestore)

## 1. Data Invariants
1. **Admin Isolation**: Only the bootstrapped admin (`Michaeltillgaard@gmail.com` with `email_verified == true`) or users listed in `/admins/{uid}` may read, list, create, update, or delete `/adminLicenses` or modify `/appConfig/licensing`.
2. **Zero Code Enumeration**: Non-admins can NEVER `list` `/licenses` or `/adminLicenses`. Plaintext license codes exist only in `/adminLicenses`, which is strictly inaccessible to non-admins.
3. **Immutable Audit & Bounds**: `createdAt` is immutable (`== request.time` on create), `updatedAt` must equal `request.time`, all string sizes are strictly bounded, and `maxActivations` is bounded to `1..100`.
4. **Activation Integrity**: Non-admin activation on `/licenses/{codeHash}` can ONLY increment `activations` by `+1` when `revoked == false`, `activations < maxActivations`, and `expiresAt == null || expiresAt > request.time` — and cannot alter `revoked`, `maxActivations`, `activationVersion`, `expiresAt`, `label`, `codeMasked`, or `createdAt`.
5. **Default Deny**: All unmatched paths are denied via `match /{document=**} { allow read, write: if false; }`.

## 2. Dirty Dozen Adversarial Payloads
1. **List Scraping**: Unauthenticated or non-admin `list` on `/adminLicenses` -> `PERMISSION_DENIED`.
2. **Hashed License Scraping**: Non-admin `list` on `/licenses` -> `PERMISSION_DENIED`.
3. **Unverified Email Admin Spoof**: Signed-in user claiming admin email with `email_verified: false` -> `PERMISSION_DENIED`.
4. **Self-Admin Escalation**: Signed-in non-admin writing `/admins/{uid}` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field**: Creating `/licenses/{codeHash}` with extra field `isFreeForever: true` -> `PERMISSION_DENIED`.
6. **Client-Spoofed Timestamp**: Creating `/adminLicenses/{id}` with backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
7. **Revoked License Activation**: Non-admin incrementing `activations` when `existing().revoked == true` -> `PERMISSION_DENIED`.
8. **Expired License Activation**: Non-admin incrementing `activations` when `existing().expiresAt <= request.time` -> `PERMISSION_DENIED`.
9. **Over-Limit Activation**: Non-admin incrementing `activations` when `existing().activations >= existing().maxActivations` -> `PERMISSION_DENIED`.
10. **Activation Count Reset / Jump**: Non-admin setting `activations` to `0` or `+2` instead of `existing().activations + 1` -> `PERMISSION_DENIED`.
11. **Policy Tampering**: Non-admin updating `/appConfig/licensing` to set `licensingEnabled: false` or `trialDays: 99999` -> `PERMISSION_DENIED`.
12. **Oversized Document ID / String Poisoning**: Writing or getting `/licenses/<1500-char-id>` or `label` > 80 chars -> `PERMISSION_DENIED`.
