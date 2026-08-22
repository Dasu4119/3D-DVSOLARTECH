# Architecture & Data Authority Audit

**Project:** 3D-DVSOLARTECH  
**Branch:** `main`  
**Audit:** P0 backend/frontend source-of-truth hardening  

## Executive decision

The canonical business-data source must be the backend database/API. The web client may hold transient UI state, but it must not become a second authoritative project/design model.

Current repository structure supports this direction: the repository contains a web client, a backend service, and a Prisma/PostgreSQL schema. The web client already routes project/design/calculation/report mutations through `web/lib/api-client.js`.

## Verified architecture

```text
Browser / Web UI
      |
      | HTTP API
      v
Backend API
      |
      v
Prisma / PostgreSQL
      |
      +-- User
      +-- Project
      +-- Design
      +-- ProjectComponent
      +-- Calculation
      +-- Report
      +-- AIAnalysis
```

## Current authoritative entities

| Domain | Current backend authority | Current storage | Decision |
|---|---|---|---|
| User | `User` | PostgreSQL | Backend authoritative |
| Project metadata | `Project` | PostgreSQL | Backend authoritative |
| 3D design | `Design.data3d` | PostgreSQL JSON | Backend authoritative |
| Design configuration | `Design.config` | PostgreSQL JSON | Backend authoritative |
| Project equipment | `ProjectComponent` | PostgreSQL JSON | Backend authoritative |
| Calculations | `Calculation` | PostgreSQL JSON/result | Backend authoritative record |
| Reports | `Report` | PostgreSQL | Backend authoritative |
| AI analysis | `AIAnalysis` | PostgreSQL | Backend record |
| Visual/UI state | Browser | React/Next state | Frontend-owned |

## Immediate risks found

### 1. Design data is overly generic

`Design.data3d` and `Design.config` are untyped JSON. This is flexible, but it permits multiple incompatible shapes to enter persistence. Introduce a versioned canonical design contract before adding more fields.

### 2. Project business inputs are not explicitly modeled

The current `Project` model contains location, array type and status, but solar engineering inputs such as roof geometry, tariff assumptions, production assumptions and financial assumptions are not first-class database fields. They may currently be embedded in `Design.config` or calculation JSON. This must be resolved deliberately rather than duplicated in the frontend.

### 3. Equipment is generic JSON

`ProjectComponent.specs` is JSON with a free-form `type`. This should eventually become a versioned equipment contract/catalog model so panel/inverter specifications cannot silently diverge between UI and calculation code.

### 4. Calculation records need provenance

A calculation currently has `type`, `result` and `data`, plus optional project/design relationships. Add explicit provenance/version fields so production and financial results can be identified as calculated from a specific design revision and calculation-engine version.

### 5. API client has an unsafe browser-only token assumption

The request interceptor directly reads `localStorage`. This is unsuitable for server-rendered contexts and should be isolated behind a client-only auth mechanism if the Next.js app uses server components or server-side requests.

### 6. API base URL has a localhost fallback

`NEXT_PUBLIC_API_URL` falls back to `http://localhost:3000/api/v1`. Production should fail clearly when the required API URL is absent rather than silently targeting localhost.

### 7. Authentication/data ownership must be enforced server-side

The API client sends a bearer token, but authority must be enforced by backend middleware and database queries. Every project/design/calculation/report lookup and mutation must be scoped to the authenticated user.

## Canonical data rules

1. A saved project is authoritative only after backend persistence succeeds.
2. The frontend may maintain a draft copy for editing, but that draft is explicitly transient.
3. Production calculations must consume the canonical saved design or an explicitly identified draft revision.
4. Financial calculations must consume persisted/versioned financial inputs.
5. Missing business data must produce validation errors, not silent frontend defaults.
6. Calculation results must carry project/design revision provenance.
7. UI labels, icons, colors, animations and layout constants may remain frontend-owned.
8. Demo/fixture data must never be used as a production fallback.

## Canonical contract target

```text
Project
  id
  ownerId
  metadata
  location
  designId / activeDesignId
  status
  createdAt
  updatedAt

Design
  id
  projectId
  schemaVersion
  revision
  roof
  obstacles
  equipment
  productionInputs
  financialInputs
  layout
  createdAt
  updatedAt

Calculation
  id
  projectId
  designId
  designRevision
  engineVersion
  type
  inputSnapshot
  result
  createdAt
```

The exact database representation can remain normalized or use JSON for complex geometry, but the API contract must be explicit and versioned.

## P0 implementation sequence

### P0.1 — Contract
- Define canonical TypeScript/JSDoc schemas for Project, Design, Equipment, ProductionInputs, FinancialInputs and Calculation provenance.
- Add schema versioning.
- Reject unknown/missing required business fields at API boundaries.

### P0.2 — Backend validation
- Validate create/update project payloads.
- Validate design payloads.
- Validate component specifications.
- Scope all reads/writes to authenticated ownership.
- Return stable error codes.

### P0.3 — Frontend authority cleanup
- Treat API responses as authoritative.
- Keep only transient draft/UI state locally.
- Remove silent business-data fallbacks.
- Invalidate dependent calculations after design changes.

### P0.4 — Provenance
- Add design revision and calculation engine version.
- Persist calculation input snapshots.
- Mark calculations stale when their source design changes.

### P0.5 — Regression tests
- create -> save -> reload
- update -> reload
- design revision -> production invalidation
- design revision -> financial invalidation
- unauthorized project access denied
- malformed design rejected
- missing required business data rejected
- production calculation provenance matches saved design
- financial calculation provenance matches saved design

## Acceptance criteria

The P0 milestone is complete only when all of the following are true:

- No business-critical value silently defaults in the frontend.
- A persisted design can be reloaded without reconstructing missing values from UI constants.
- Every calculation identifies the project/design revision it used.
- A changed design cannot display an old calculation as current.
- Backend authorization prevents cross-user project access.
- API payloads have a versioned canonical shape.
- E2E save/reload/calculation tests pass in CI.

## Next engineering ticket

**P0 — Implement the versioned Project/Design contract and backend validation layer, then migrate frontend consumers to that contract.**

Do not add new product features until this acceptance criteria is green.
