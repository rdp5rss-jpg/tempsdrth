# Security Specification — Laxmi Sunrise Demo Admin

## 1. Data Invariants
1. **Admin-Controlled Access**: Only authenticated, email-verified administrators may list, read, update, or delete `/demo_submissions`. Validated demo submissions may be created with strictly validated non-sensitive fields.
2. **No Sensitive Fields**: `demo_submissions` strictly rejects passwords, OTPs, access codes, verification codes, or shadow fields via `keys().hasOnly(...)`.
3. **Immutable Audit Metadata**: `submissionId` and `createdAt` cannot be modified after creation, and `createdAt` / `updatedAt` must equal `request.time`.
4. **No Self-Promotion**: Users cannot create or modify their own `/admins/{uid}` document unless already an authorized admin.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/demo_submissions` -> denied (`request.auth == null`).
2. Authenticated non-admin `get` on `/demo_submissions/sub_001` -> denied (`!isAdmin()`).
3. Email spoofing (`email == adminEmail`, `email_verified == false`) -> denied (`!isVerifiedUser()`).
4. Shadow field injection on create (`{ ..., isAdmin: true }`) -> denied (`keys().hasOnly(...)`).
5. Sensitive credential field injection (`{ ..., password: "123", otp: "123456" }`) -> denied (`keys().hasOnly(...)`).
6. Invalid `submissionId` path poisoning (`../etc/passwd` or 200-char ID) -> denied (`!isValidId(submissionId)`).
7. Oversized `profileName` (> 120 chars) -> denied (`size() <= 120`).
8. Invalid `status` enum (`status: "hacked"`) -> denied (`status in ['completed', 'pending']`).
9. Forged client `createdAt` timestamp (`createdAt != request.time`) -> denied.
10. Modifying `createdAt` or `submissionId` on update -> denied.
11. Negative `points` value (`points: -50`) -> denied (`points >= 0`).
12. Non-admin creating `/admins/{uid}` self-promotion record -> denied.
