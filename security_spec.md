# Firestore Security Specification (Phase 0)

## Data Invariants
1. **Default-Deny Catch-All**: Every unspecified Firestore path is denied for reads and writes.
2. **Identity & Email Verification**: Client writes require `request.auth != null` and `request.auth.token.email_verified == true`.
3. **No Self-Assigned Privileges**: A client creating `/users/{userId}` can ONLY set `role == 'student'`, `active == true`, and `uid == request.auth.uid == userId`. Role and ownership fields are immutable on update.
4. **PII Isolation**: `/users/{userId}` (which stores `email`) is readable (`get`) ONLY by its owner (`request.auth.uid == userId`) or a verified admin; `list` on `/users` is restricted to verified admins.
5. **Student Record Ownership**: `/students/{studentId}` is readable (`get`/`list`) ONLY by its owner (`resource.data.ownerUid == request.auth.uid`) or a verified admin.
6. **Temporal Integrity**: `createdAt` must equal `request.time` on creation and stay immutable on update; `updatedAt` must equal `request.time` on creation and update.
7. **Strict Schema & Bounds**: All IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128`), all strings enforce bounded `.size()`, and both `create` (`hasAll`/`hasOnly`) and `update` (`affectedKeys().hasOnly(...)`) forbid ghost/shadow fields.

## The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read/write to `/users/u1` or `/students/student_u1` -> DENIED.
2. Unverified email (`email_verified: false`) attempting create/update even if email matches admin -> DENIED.
3. Self-escalation: creating `/users/{uid}` with `role: 'admin'` or `role: 'faculty'` -> DENIED.
4. Ghost/shadow field on create: adding `isVerified: true` or `customClaim: 'admin'` to `/users/{uid}` or `/students/{studentId}` -> DENIED.
5. Shadow field on update: updating `/students/{studentId}` with `{ name: 'Valid', extraFlag: true }` -> DENIED.
6. Identity spoofing: creating `/students/student_other` with `ownerUid: 'other_uid'` -> DENIED.
7. Role mutation on update: updating `/users/{uid}` to change `role` from `'student'` to `'admin'` -> DENIED.
8. Ownership hijacking: updating `/students/{studentId}` to change `ownerUid` -> DENIED.
9. Client timestamp tampering: sending `createdAt` or `updatedAt` != `request.time` -> DENIED.
10. ID poisoning: targeting doc ID containing `/` or >128 chars or invalid characters -> DENIED.
11. Value poisoning: sending oversized string (`name.size() > 80` or `schoolName.size() > 120`) or non-numeric `rollNumber` -> DENIED.
12. Blanket query scraping: listing `/users` or `/students` without owner filter as non-admin -> DENIED.
