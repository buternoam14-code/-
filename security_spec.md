# Security Specification — Ayalon Run (`/users/{userId}`)

## 1. Data Invariants
1. Each `/users/{userId}` document stores ONLY non-PII game progression for the authenticated user matching `userId == request.auth.uid == resource.data.ownerId`.
2. Unauthenticated users and other authenticated users MUST NEVER read, list, create, update, or delete another player's save document.
3. Collection-level listing (`allow list`) on `/users` is explicitly denied (`false`) to prevent account enumeration.
4. All numeric progression fields are bounded integers (`highScore`: 0..100000000, `coffee`: 0..100000000, `starterShields`: 0..999, `starterMagnets`: 0..999, `magnetLevel`: 0..3).
5. `unlockedSkins` is strictly bounded (`1 <= size <= 8`), contains only valid skin IDs from the 8-skin allowlist, and always includes `'classic'`.
6. `selectedSkin` must belong to the 8-skin allowlist and must be present in `unlockedSkins`.
7. `ownerId` and `createdAt` are immutable after creation; `createdAt` and `updatedAt` must strictly equal `request.time`.
8. Shadow/ghost fields (e.g., `isAdmin`, `role`, `email`) are strictly rejected via `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on update.

## 2. The "Dirty Dozen" Adversarial Payloads (all MUST return `PERMISSION_DENIED`)
1. **Unauthenticated read/write** on `/users/uid123`.
2. **Cross-user read** (`uidA` reading `/users/uidB`).
3. **Cross-user write** (`uidA` writing `/users/uidB` with `ownerId: 'uidA'`).
4. **Collection list scraping** (`list /users`).
5. **Identity spoofing** (`uidA` creating `/users/uidA` with `ownerId: 'uidB'`).
6. **Shadow field injection** on create (`isAdmin: true`, `role: 'admin'`).
7. **Shadow field injection** on update (adding `bonus: 9999` via `updateDoc`).
8. **Invalid path ID poisoning** (ID containing spaces, `/`, or length > 128).
9. **Unverified email write** (`request.auth.token.email_verified == false`).
10. **Value poisoning — negative/overflow numbers** (`coffee: -50`, `magnetLevel: 99`, `highScore: 9999999999`).
11. **Array poisoning** (`unlockedSkins: ['classic', 'hacked']` or `size > 8` or missing `'classic'`).
12. **Client timestamp forgery / immutable field tamper** (`createdAt: 2020-01-01` or changing `ownerId` / `createdAt` on update).
