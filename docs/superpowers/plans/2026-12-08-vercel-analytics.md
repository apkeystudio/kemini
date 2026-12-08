# Vercel Analytics Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Enable Vercel Analytics across every route in this Next.js application.

**Architecture:** Import the Next.js Analytics client component in the root layout and render it inside the document body, so all routes inherit analytics instrumentation.

**Tech Stack:** Next.js App Router, React, `@vercel/analytics`

**Spec:** Approved conversation design from 2026-12-08.

## Global Constraints

- Use the package export `@vercel/analytics/next`.
- Mount `<Analytics />` in `app/layout.tsx`.
- Do not add route-specific analytics or change application behavior outside analytics.

## Review Focus

- Missing analytics on non-page routes: covered by mounting once in the root layout.
- Package export or runtime mismatch: covered by the Next.js build check.

---

### Task 1: Add Global Vercel Analytics

**Files:**
- Modify: `app/layout.tsx`
- Test: `npm run build`

**Interfaces:**
- Consumes: exported `Analytics` component from `@vercel/analytics/next`.
- Produces: one globally mounted analytics component in the root layout.

- [ ] **Step 1: Add the package import to `app/layout.tsx`**

Add this import alongside the existing imports:

```tsx
import { Analytics } from "@vercel/analytics/next";
```

- [ ] **Step 2: Render analytics inside the root layout body**

Place `<Analytics />` after `{children}` in the `<body>` element.

- [ ] **Step 3: Run the Next.js production build**

Run: `npm run build`

Expected: build completes successfully and confirms the import and component compile in the Next.js App Router.
