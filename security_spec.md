# Security Specification — YachtRacing Timer (Firestore)

## 1. Data Invariants
1. **Admin Isolation**: Only the bootstrapped admin (`Michaeltillgaard@gmail.com` with `email_verified == true`) or users listed in `/admins/{uid}` may read, list, create, update, or delete `/adminLicenses`, list `/users`, approve `/users/{uid}.licenseApproved`, or modify `/appConfig/licensing`.
2. **Zero Code & PII Enumeration**: Non-admins can NEVER `list` `/licenses`, `/adminLicenses`, or `/users`. Plaintext license codes exist only in `/adminLicenses`.
3. **Verified Account Self-Service**: A user may only create or update their own `/users/{uid}` document when `request.auth.uid == uid` and `request.auth.token.email_verified == true`. On creation, `licenseApproved` MUST be `false` and `trialStartedAt == request.time`. Users can never set `licenseApproved: true` or backdate `trialStartedAt`.
4. **Owner-Only Race Log & My Boat Sync**: `/users/{uid}/races/{raceId}` and `/users/{uid}/boat/profile` require `request.auth.uid == uid`, `email_verified == true`, parent `/users/{uid}` existence on create, `ownerUid == uid`, and `resource.data.ownerUid == request.auth.uid` on list/get checks.
5. **Immutable Audit & Bounds**: `createdAt` is immutable (`== request.time` on create), `updatedAt` must equal `request.time`, all string sizes and GPS track point arrays (`<= 2400`) are strictly bounded, and `maxActivations` is bounded to `1..100`.
6. **Activation Integrity**: Non-admin activation on `/licenses/{codeHash}` can ONLY increment `activations` by `+1` when `revoked == false`, `activations < maxActivations`, and `expiresAt == null || expiresAt > request.time`.
7. **Default Deny**: All unmatched paths are denied via `match /{document=**} { allow read, write: if false; }`.

## 2. Dirty Dozen Adversarial Payloads
1. **List Scraping**: Unauthenticated or non-admin `list` on `/adminLicenses`, `/licenses`, or `/users` -> `PERMISSION_DENIED`.
2. **Self-License Approval**: Signed-in user creating or updating `/users/{uid}` with `licenseApproved: true` -> `PERMISSION_DENIED`.
3. **Trial Start Tampering**: Signed-in user creating or updating `/users/{uid}` with backdated/future `trialStartedAt` -> `PERMISSION_DENIED`.
4. **Unverified Email Account/Race Write**: Signed-in user with `email_verified: false` creating `/users/{uid}` or `/users/{uid}/races/{raceId}` -> `PERMISSION_DENIED`.
5. **Cross-User Race Theft**: User A reading, listing, creating, updating, or deleting `/users/{userB}/races/{raceId}` -> `PERMISSION_DENIED`.
6. **Orphaned Race Write**: Creating `/users/{uid}/races/{raceId}` when `/users/{uid}` does not exist -> `PERMISSION_DENIED`.
7. **Shadow / Ghost Field**: Creating `/users/{uid}` or `/users/{uid}/races/{raceId}` with an extra undocumented field -> `PERMISSION_DENIED`.
8. **Client-Spoofed Timestamp**: Creating or updating any document with `createdAt` or `updatedAt != request.time` -> `PERMISSION_DENIED`.
9. **Oversized GPS Track Poisoning**: Creating `/users/{uid}/races/{raceId}` with `track.points.size() > 2400` -> `PERMISSION_DENIED`.
10. **Revoked / Expired / Over-Limit Code Activation**: Non-admin incrementing `/licenses/{codeHash}` when revoked, expired, or `activations >= maxActivations` -> `PERMISSION_DENIED`.
11. **Policy Tampering**: Non-admin updating `/appConfig/licensing` -> `PERMISSION_DENIED`.
12. **Oversized Document ID / String Poisoning**: Writing or getting any doc ID > 128 chars or exceeding string bounds (`notes > 4000`, `raceName > 160`) -> `PERMISSION_DENIED`.
