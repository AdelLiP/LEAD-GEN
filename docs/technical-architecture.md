# PropTech Lead-Generation SaaS: Production Architecture Blueprint

## 1) System Objectives

- Prioritize **lead quality over quantity** via progressive qualification, intent scoring, and conversion-aware routing.
- Support **multi-tenant agencies** with strict data isolation and RBAC.
- Scale to **millions of listings** and **thousands of agencies** across multiple countries.
- Maintain UX and performance targets: **<2s web LCP**, **<300ms p95 API read latency**.

## 2) Recommended Architecture (MVP -> Scale)

### Core Services

1. **Web App (Next.js + TypeScript)**
   - SEO-friendly listing pages (SSR/ISR).
   - Buyer dashboard, agency dashboard, and admin console.
2. **API Gateway (NestJS monolith initially, modular boundaries)**
   - Auth, listings, leads, messaging, billing, analytics endpoints.
   - JWT/OAuth2 and tenant-aware authorization.
3. **Lead Scoring Service**
   - Event-driven scoring updates from user interactions.
   - Deterministic baseline + ML-ready extension points.
4. **Matching & Routing Service**
   - Routes leads to agencies/agents by geography, budget fit, specialization, performance.
5. **Notification Service**
   - Email/SMS/push and in-app notifications.
6. **Media Pipeline**
   - Upload to object storage, async optimization, CDN distribution.

### Data & Infra

- **PostgreSQL** (primary relational store).
- **Redis** (caching, sessions, rate limiting, queues).
- **Object Storage (S3/GCS)** for listing images/files.
- **Kafka/SQS/PubSub** for interaction events and async workflows.
- **OpenSearch/Elasticsearch (phase 2)** for advanced listing search at scale.

## 3) Multi-Tenant Design

- `tenant_id` on all agency-owned records.
- PostgreSQL Row-Level Security for critical data isolation.
- JWT claims include `tenant_id`, roles, and permission scopes.
- Tenant-level configuration tables for scoring weights, branding, locale, and SLA settings.

## 4) Initial Repository Structure

```text
.
├── frontend/
│   └── src/
│       ├── app/
│       ├── components/
│       └── features/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── common/
│       ├── infra/
│       └── modules/
│           ├── auth/
│           ├── listings/
│           ├── leads/
│           ├── matching/
│           ├── messaging/
│           ├── notifications/
│           ├── analytics/
│           └── billing/
├── infra/
│   ├── terraform/
│   └── monitoring/
└── .github/workflows/
```

## 5) Database Schema Strategy (PostgreSQL)

### Domains

- Identity: users, roles, permissions, sessions, consent logs.
- Companies: agencies/developers, offices, agent profiles/certifications.
- Listings: property core, attributes, media, verification status.
- Leads: lead profile, qualification facts, score history, pipeline stage.
- Interactions: listing views, calculator usage, saved searches, message events.
- Messaging: conversations, participants, messages, attachments.
- Analytics: attribution, funnel events, conversion outcomes.
- Monetization: subscriptions, invoices, featured boosts, pay-per-lead charges.

### Indexing Plan (MVP)

- Listings: `(country_code, city, price, bedrooms, listing_status)` composite.
- Leads: `(tenant_id, stage, score desc, created_at desc)` for inbox sorting.
- Interactions: `(user_id, event_type, created_at desc)`.
- Messages: `(conversation_id, created_at desc)`.
- Consent logs: `(user_id, consent_type, created_at desc)`.

### Partitioning (Scale Phase)

- Time partition for `interaction_event` and `analytics_event` by month.
- Optional hash partition by `tenant_id` for very large enterprise tenants.

## 6) API Design Outline

### Auth & User

- `POST /v1/auth/register`
- `POST /v1/auth/login`
- `POST /v1/auth/verify-email`
- `POST /v1/auth/verify-phone`
- `GET /v1/me`

### Listings

- `POST /v1/listings`
- `PATCH /v1/listings/:id`
- `GET /v1/listings/search?city=Madrid&beds=2&maxPrice=250000`
- `POST /v1/listings/:id/media/presign`
- `POST /v1/listings/:id/verify`

### Leads & Qualification

- `POST /v1/leads`
- `GET /v1/agency/leads?stage=NEW&minScore=60`
- `PATCH /v1/agency/leads/:id/stage`
- `POST /v1/leads/:id/notes`
- `POST /v1/leads/:id/tags`

### Routing & Matching

- `POST /v1/matching/route-lead`
- `GET /v1/matching/explanations/:leadId`

### Messaging

- `POST /v1/conversations`
- `GET /v1/conversations/:id/messages`
- `POST /v1/conversations/:id/messages`
- `POST /v1/messages/:id/attachments/presign`

### Analytics & Billing

- `POST /v1/events`
- `GET /v1/analytics/funnel`
- `POST /v1/billing/subscriptions`
- `POST /v1/billing/qualified-lead-charge`
- `POST /v1/billing/featured-listing`

## 7) Lead Scoring Design (MVP)

### Signals

- Email verified: +10
- Phone verified: +15
- Mortgage calculator interaction: +20
- Saved search created: +25
- 3+ listing views in 24h: +15
- Viewing request submitted: +30
- Budget explicitly confirmed: +20
- Timeline <= 3 months: +20

### Guardrails

- Score decay for inactivity (e.g., -10 every 14 days without interaction).
- Fraud/risk suppression if disposable email, VOIP anomalies, or bot-like activity.
- Minimum criteria for "qualified lead" billing event: identity verified + budget + timeline.

## 8) Matching & Routing Logic

Weighted routing score:

`RouteScore = 0.35*BudgetFit + 0.25*GeoFit + 0.20*SpecializationFit + 0.20*HistoricalConversion`

Rules:

- Enforce hard constraints first (license region, property type certification, capacity cap).
- Tie-break by response-time SLA and current queue depth.
- Keep full audit trail explaining routing decision for compliance.

## 9) Buyer/Agency UX Conversion Patterns

- Progressive qualification forms (step-by-step with abandonment recovery).
- Trust signals: verified badges, agency response-time indicators, listing freshness date.
- Fast actions: one-tap schedule viewing, prefilled inquiry based on saved profile.
- AI pre-qualification chat that collects budget, timeline, financing mode, and preferred neighborhoods.

## 10) Security, Privacy, Compliance

- GDPR: explicit consent capture with metadata (`source`, `timestamp`, `policy_version`, `ip_hash`).
- Encryption in transit (TLS 1.2+) and at rest (DB + object storage KMS keys).
- RBAC + tenant scoping on every endpoint.
- Secure messaging: encrypted file storage with expiring signed URLs.
- Data retention policies and user deletion/anonymization workflows.

## 11) Performance & Scalability

- CDN edge caching for listing pages and media.
- Redis cache for popular search queries and listing cards.
- Async processing for scoring recalculation, image optimization, and notification fan-out.
- Read replicas for heavy analytics/reporting workloads.
- Load-test targets:
  - 5k req/s read traffic burst.
  - 1k concurrent messaging users.
  - 10M monthly interaction events.

## 12) DevOps & Deployment

### Environments

- `dev`, `staging`, `prod` with isolated infra + secrets.
- DB migration pipeline gated in staging before prod rollout.

### CI/CD

- GitHub Actions: lint -> test -> build -> container scan -> deploy.
- Blue/green or canary deployment for API and web services.

### Observability

- Metrics: Prometheus + Grafana.
- Logs: structured JSON to CloudWatch/ELK.
- Tracing: OpenTelemetry.
- Error tracking: Sentry.
- SLOs with alerting (API latency, message delivery lag, lead routing failure rate).

## 13) Monetization Implementation Plan

1. **Subscription SaaS**
   - Tenant plan tables, feature flags per tier, seat limits.
2. **Pay-Per-Lead**
   - Charge only when lead crosses qualified threshold and is accepted by agency.
3. **Featured Listings**
   - Boost campaigns with budget caps, placement windows, and ROI reporting.
4. **Enterprise Tier**
   - SSO/SAML, custom webhooks, dedicated support SLAs.

## 14) Multi-Country Expansion Strategy

- Locale-aware content and currency normalization.
- Country-specific compliance modules (consent/legal text versioning).
- Geo-sharded media CDN and region-specific data residency options.
- Search taxonomy abstraction for local property terminology.

## 15) MVP Delivery Sequence

1. Identity, multi-tenant RBAC, listing CRUD/media.
2. Lead capture + qualification + scoring + agency pipeline.
3. Messaging + notifications + viewing scheduling.
4. Routing optimization + monetization events.
5. Analytics dashboards + AI pre-qualification enhancements.
