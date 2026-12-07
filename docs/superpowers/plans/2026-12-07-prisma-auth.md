# Prisma Authentication Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Indonesian login, registration, and password recovery pages backed by Prisma.

**Architecture:** Keep the existing `User` fields and add Prisma models for revocable sessions and single-use password-reset tokens. Use validated Next.js Server Actions, Node crypto for password/token primitives, and SMTP for reset delivery; leave the existing chat page public.

**Tech Stack:** Next.js 16.5 App Router, React 19, Prisma 7 PostgreSQL adapter, Node crypto, Nodemailer, built-in Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-07-prisma-auth-design.md`

## Global Constraints

- Preserve the existing `User` model and Prisma 7 client generator.
- Use Next.js Server Actions for mutations and validate all submitted input on the server.
- Keep database access and secrets server-only.
- Password recovery must show a generic response for unknown email addresses; missing SMTP configuration or delivery errors must be reported explicitly.
- Do not require authentication to use or change the existing chat page.
- Do not run or apply a database migration as part of this change.

## Review Focus

- Missing or malformed form fields, overlong values, and invalid usernames are rejected without database writes.
- Wrong credentials and unknown accounts produce the same login message.
- Duplicate registration races return a useful generic error rather than a server exception.
- Unknown email addresses do not reveal account existence; absent SMTP configuration is clearly reported.
- Expired, used, malformed, or concurrently consumed reset tokens cannot change passwords or preserve existing sessions.

---

### Task 1: Add Prisma auth persistence and runtime client

**Files:**
- Modify: `prisma/schema.prisma`
- Create: `lib/db.ts`
- Create: `prisma/migrations/20261207000000_initial_schema/migration.sql`
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `.env.example`

**Interfaces:**
- Produces: `prisma` from `lib/db.ts`, a singleton configured with `PrismaPg`.
- Produces: `AuthSession` with `userUuid`, unique `tokenHash`, `expiresAt`, and `createdAt`.
- Produces: `PasswordResetToken` with unique `userUuid`, unique `tokenHash`, `expiresAt`, nullable `usedAt`, and `createdAt`.

- [ ] **Step 1: Add Prisma adapter and email transport dependencies**

Run: `npm install @prisma/adapter-pg@7.10.1 pg nodemailer && npm install --save-dev @types/pg @types/nodemailer`

Expected: Prisma's adapter version matches the installed Prisma 7 version, and PostgreSQL/SMTP imports type-check.

- [ ] **Step 2: Extend the schema and create the runtime Prisma singleton**

Add the two auth models with cascading user relations and mapped snake_case table/column names. Add relation arrays to `User`. In `lib/db.ts`, import `server-only`, fail clearly when `DATABASE_URL` is absent, construct `PrismaPg` and reuse one `PrismaClient` across development reloads.

- [ ] **Step 3: Add runtime configuration example**

Create `.env.example` with placeholders for `DATABASE_URL`, `APP_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`. Do not copy values from `.env`.

- [ ] **Step 4: Generate the initial migration SQL without applying it**

Run: `mkdir -p prisma/migrations/20261207000000_initial_schema && npx prisma migrate diff --from-empty --to-schema prisma/schema.prisma --script --output prisma/migrations/20261207000000_initial_schema/migration.sql`

Expected: SQL describes the complete schema, including the new auth models; no database connection or migration application occurs.

- [ ] **Step 5: Validate and generate Prisma**

Run: `npx prisma validate && npx prisma generate`

Expected: both commands pass and generate the client at `lib/generated/prisma`.

### Task 2: Implement and test cryptographic primitives

**Files:**
- Create: `lib/auth-crypto.ts`
- Create: `lib/auth-crypto.test.mts`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Produces: `hashPassword(password: string): Promise<string>`.
- Produces: `verifyPassword(password: string, storedHash: string): Promise<boolean>`.
- Produces: `createOpaqueToken(): string` and `hashToken(token: string): string`.
- Produces: `validatePassword(password: string): string | null`, returning an error message or `null`.

- [ ] **Step 1: Write failing tests**

Add Node built-in tests asserting that a password hash verifies only the original password, two hashes of one password differ, token digests are stable, and password limits reject short and overlong values.

- [ ] **Step 2: Run the tests and confirm failure**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/auth-crypto.test.mts`

Expected: FAIL because `lib/auth-crypto.ts` does not exist yet.

- [ ] **Step 3: Implement crypto helpers**

Use `scrypt` with a random salt for password storage; encode algorithm, salt, and derived key in the stored value. Compare derived keys with `timingSafeEqual`. Use 32 random bytes for opaque tokens and SHA-256 hex digests for database lookup. Enforce 8–128 characters and a 1024-byte maximum password size.

- [ ] **Step 4: Add the test command and verify**

Add `"test:auth": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/auth-crypto.test.mts"` to `package.json`.

Run: `npm run test:auth`

Expected: all crypto and password-validation tests pass.

### Task 3: Add registration, login, reset delivery, and session actions

**Files:**
- Create: `app/auth/actions.ts`
- Create: `lib/auth-email.ts`
- Create: `lib/auth-email-config.ts`
- Create: `lib/auth-email-config.test.mts`
- Create: `lib/auth-validation.ts`
- Create: `lib/auth-validation.test.mts`
- Modify: `prisma/schema.prisma`
- Modify: `prisma/migrations/20261207000000_initial_schema/migration.sql`
- Create: `prisma/migrations/migration_lock.toml`
- Modify: `package.json`

**Interfaces:**
- Consumes: `prisma`, `hashPassword`, `verifyPassword`, `validatePassword`, `createOpaqueToken`, and `hashToken`.
- Produces: `AuthActionState = { message?: string; fieldErrors?: Record<string, string> }`.
- Produces: `registerAction(previousState: AuthActionState, formData: FormData): Promise<AuthActionState>`.
- Produces: `loginAction(previousState: AuthActionState, formData: FormData): Promise<AuthActionState>`.
- Produces: `requestPasswordResetAction(previousState: AuthActionState, formData: FormData): Promise<AuthActionState>`.
- Produces: `resetPasswordAction(previousState: AuthActionState, formData: FormData): Promise<AuthActionState>`.
- Produces: `logoutAction(): Promise<never>` for a later sign-out entry point.
- Produces: `validateRegistrationInput`, `validateLoginInput`, `validateResetRequestInput`, and `validateResetPasswordInput` in `lib/auth-validation.ts`.
- Produces: `getAuthEmailSettings(environment)` in `lib/auth-email-config.ts`, which validates and normalizes SMTP settings.

- [ ] **Step 1: Write failing form and email-configuration tests**

Test normalization and validation for registration, login, reset requests, and reset completion, including malformed token and password-confirmation mismatch. Test valid SMTP configuration and rejection of missing settings or invalid `APP_URL`.

- [ ] **Step 2: Run the tests and confirm failure**

Run: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON --experimental-strip-types --test lib/auth-validation.test.mts lib/auth-email-config.test.mts`

Expected: FAIL because the new email configuration module does not exist yet.

- [ ] **Step 3: Implement pure form validators and SMTP settings validation**

Normalize email and username to lowercase, validate full name, username, email, password, login identifier, reset token, and password confirmation. Accept the password validator as a function argument so the helpers remain testable without importing server code. Parse SMTP port as an integer, require all credentials and a valid HTTP(S) `APP_URL`, and require HTTPS in production.

- [ ] **Step 4: Implement the SMTP delivery helper**

In `lib/auth-email.ts`, validate the required SMTP settings and absolute `APP_URL`, construct Nodemailer transport from server-only environment variables, and send a reset URL. Throw a typed/configuration error when settings are absent; do not log reset URLs, tokens, credentials, or raw user data.

- [ ] **Step 5: Implement registration, login, recovery, and logout actions**

Create `User`, `UserRole(Member)`, and `UserProfile(Member)` atomically, and map Prisma unique conflicts to a generic duplicate-account response. Login accepts email or username and uses one generic invalid-credentials message. On success, create a 30-day database session storing only the SHA-256 token digest, set an HTTP-only `SameSite=Lax` cookie, and redirect to `/`. Reset requests require valid SMTP configuration first, return the same success message for known and unknown emails, upsert the user's single reset-token row with a fresh 32-byte token and one-hour expiry, and store only its digest. Reset completion atomically claims the matching unused unexpired digest, changes the password hash, and deletes all sessions for the user. Logout deletes only the current session and cookie.

- [ ] **Step 6: Run auth tests, lint, and type checking**

Run: `npm run test:auth && npx eslint app/auth/actions.ts lib/auth-email.ts lib/auth-email-config.ts lib/auth-validation.ts lib/auth-crypto.ts lib/db.ts && npx tsc --noEmit`

Expected: no lint or type errors.

### Task 4: Build accessible authentication pages

**Files:**
- Create: `app/auth/layout.tsx`
- Create: `app/auth/login/page.tsx`
- Create: `app/auth/register/page.tsx`
- Create: `app/auth/forgot-password/page.tsx`
- Create: `app/auth/reset-password/page.tsx`
- Create: `components/auth/AuthForms.tsx`
- Create: `components/auth/AuthCard.tsx`

**Interfaces:**
- Consumes: action-state functions from `app/auth/actions.ts`.
- Produces: minimal Indonesian forms using `useActionState`, associated labels, visible field/action errors, disabled pending buttons, and links between auth pages.

- [ ] **Step 1: Build shared auth shell and card**

Create a centered responsive layout using existing Geist fonts, theme variables, and dark styling. Include a small brand title, clear heading, and no unrelated promotional content.

- [ ] **Step 2: Build login and registration forms**

Use `useActionState` with the corresponding actions. Login fields are `identifier` and `password`; registration fields are `fullName`, `username`, `email`, and `password`. Include links to registration, login, and password recovery.

- [ ] **Step 3: Build forgot and reset forms**

Forgot password accepts `email` and presents generic success feedback. Reset password awaits Next.js `searchParams`, accepts the `token` query value, and submits it with new password and confirmation. Mark reset page `noindex` and `no-follow`, and set the page referrer policy to `no-referrer`.

- [ ] **Step 4: Verify page behavior and accessibility**

Run the app and check all four routes render at desktop and mobile widths, links target the intended routes, each input has a label, and action feedback is announced accessibly.

### Task 5: Final verification

**Files:**
- Modify: `.gitignore`
- No additional files expected.

- [ ] **Step 1: Run auth tests, Prisma validation/generation, and lint**

Run: `npm run test:auth && npx prisma validate && npx prisma generate && npx eslint app/auth components/auth lib/auth-crypto.ts lib/auth-validation.ts lib/auth-email.ts lib/auth-email-config.ts lib/db.ts && npx tsc --noEmit`

Expected: every command passes.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: all auth routes compile successfully without requiring a live database or SMTP connection during static build.

- [ ] **Step 3: Review diff and migration safety**

Run: `git diff --check && git status --short`

Expected: no whitespace errors, `.env.example` is visible to Git, unrelated existing changes remain untouched, and no database migration has been applied.
