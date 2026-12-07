# Prisma Authentication Design

## Intent

Add simple Indonesian login, registration, and password recovery pages backed by
the existing Prisma `User` model, keeping the experience consistent with the
current dark chat interface.

## Goals

- Add login, registration, forgot-password, and reset-password routes.
- Store password hashes, never plaintext passwords.
- Keep authenticated sessions revocable through database-backed sessions and an
  HTTP-only cookie.
- Deliver single-use password-reset links through configurable SMTP.
- Create new accounts as `Member` without allowing public role selection.

## Non-goals

- Do not require authentication to use or change the existing chat page.
- Do not add social sign-in, email verification, admin management, or account
  profile screens.
- Do not run or apply a database migration as part of this change.

## Constraints

- Preserve the existing `User` model and Prisma 7 client generator.
- Use Next.js Server Actions for mutations and validate all submitted input on
  the server.
- Keep database access and secrets server-only.
- Password recovery must show a generic response for unknown email addresses;
  missing SMTP configuration or delivery errors must be reported explicitly.

## Approaches

1. **Adopt an authentication library.** This reduces custom security code, but
   the existing integer `User.id` and custom field names do not match common
   Prisma adapter schemas; adapting the schema adds migration and compatibility
   risk.
2. **Preserve the current user schema and add focused Prisma auth models.**
   This keeps the requested schema intact and supports revocable sessions and
   real reset emails, at the cost of maintaining a small authentication
   service. This is the chosen approach.

## Design

- Add `AuthSession` and `PasswordResetToken` Prisma models related to `User`.
- Use Node's cryptographic primitives for password hashing, random session and
  reset tokens, and token digests; add a PostgreSQL Prisma adapter for runtime
  database access.
- Use server actions for login, registration, logout, and password recovery.
  Store only a session token digest in the database; set the browser cookie
  `HttpOnly`, `SameSite=Lax`, path `/`, and `Secure` in production.
- Send reset links with SMTP settings from server-only environment variables.
  Expire reset tokens, consume them once, and revoke existing sessions when a
  password is reset.
- Keep the requested pages minimal, responsive, accessible, and in Indonesian.
  Include links between login and registration/recovery pages.
- Add an environment-variable example and generate a migration file for review,
  but leave applying it to the database to the project owner.

## Calls left to the builder

- Choose conservative password and token expiry limits and enforce server-side
  validation.
- Use existing colors, typography, and component conventions where possible.
- Do not expose password, reset-token, or SMTP data in client-visible errors.
