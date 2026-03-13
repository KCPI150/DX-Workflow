# DetectX Workflow Studio — Production Delivery Plan

## 1. Purpose

This document defines the additional work required to evolve the current UI/UX POC into a live production system.

It is intended to be the primary blueprint for the next Codex implementation project.

This document answers:

- what is missing between the current POC and a live product
- what target architecture should be implemented
- what delivery phases and sequencing should be used
- what technical, product, security, and operational requirements must be added
- what "production-ready" means for DetectX Workflow Studio

---

## 2. Document strategy

For the next Codex project, **one anchor document is the right starting point**.

Reasoning:

- the current codebase is still compact enough that a single source of truth reduces ambiguity
- the next implementation project needs execution sequencing more than document decomposition
- splitting too early across many docs would create handoff risk around scope ownership and dependency order

Recommended rule:

- use this file as the authoritative production blueprint
- split into supporting documents only when implementation reaches the point where one of these areas becomes independently large enough to need its own detailed spec:
  - workflow execution engine
  - auth/RBAC and tenant model
  - API contracts
  - LLM provider integration and safety controls
  - operations / SRE runbooks

---

## 3. Current baseline

The existing POC already proves these areas:

- a JSON-driven workflow canvas
- three baked-in templates
- mock live metrics and activity feed
- environment switching across Simulation, UAT, and Production
- draft-first save behavior
- version history, validation, diff, and promotion UX
- mock chat editing through local patch generation
- draggable nodes and reset-layout behavior

The current POC does **not** yet provide:

- real persistence
- real workflow execution
- real APIs
- authentication / authorization
- tenant isolation
- audit-grade change logging
- real UAT or production data sources
- real event infrastructure
- real OpenAI-backed generation
- resilience, observability, or security hardening

---

## 4. Production objective

Build a production-grade DetectX Workflow Studio that:

- stores workflows durably
- executes or orchestrates real workflow behavior through a controlled runtime
- separates authoring, validation, UAT, and production publication
- supports organization and tenant boundaries
- exposes safe APIs for UI and integration use
- provides reliable rollback, auditability, and promotion control
- supports AI-assisted editing under strict validation and policy guardrails

This should remain a **safe workflow product**, not a loose diagram editor.

---

## 5. Production scope delta

The following work must be added beyond the POC.

### 5.1 Platform and infrastructure

- deployable frontend
- backend application layer
- primary database
- cache layer where justified
- event transport
- object storage if workflow attachments or artifacts are introduced
- CI/CD pipelines
- environment-specific deployment configurations

### 5.2 Backend domain services

- workflow service
- template service
- version service
- validation service
- promotion service
- execution/orchestration integration service
- activity/audit service
- chat-generation service

### 5.3 Security and governance

- authentication
- RBAC
- tenant isolation
- secrets management
- audit logging
- approval controls for promotion
- policy controls around AI-assisted edits

### 5.4 Production UX support

- real save states
- API-backed versions and diffs
- long-running operation feedback
- error handling
- optimistic vs confirmed update strategy
- role-aware actions
- operational alerting surfaces

---

## 6. Target product model

The production system should formalize these bounded concepts.

### 6.1 Template

Reusable starting point. Can be:

- system template
- organization template
- tenant/user template

### 6.2 Workflow definition

The canonical authored workflow JSON including:

- nodes
- edges
- metadata
- layout hints
- execution configuration
- ownership metadata

### 6.3 Workflow version

Immutable snapshot of a workflow definition with:

- version number
- parent lineage
- author
- timestamps
- validation result
- promotion state
- approval metadata

### 6.4 Draft

Editable working version. Only drafts should be mutable.

### 6.5 Published environment version

An immutable version activated for:

- Simulation
- UAT
- Production

### 6.6 Activity event

Operational or authoring event visible in the product feed.

### 6.7 Audit record

Append-only record of governance-relevant system actions including:

- workflow changes
- validation results
- promotion approvals
- rollbacks
- AI-assisted edit requests and applies

### 6.8 Execution runtime binding

Reference from authored workflow to the real execution/orchestration runtime.

The authored model should not be tightly coupled to one runtime implementation.

---

## 7. Target architecture

## 7.1 Recommended deployment shape

Use a multi-tier architecture:

1. React frontend
2. backend API/service layer
3. persistent store layer
4. eventing and execution integration layer

Recommended initial production stack:

- Frontend: React, TypeScript, Vite or Next.js if SSR/admin constraints later justify it
- Backend: TypeScript service stack, preferably NestJS or a similarly structured Node framework
- Database: PostgreSQL
- Cache / ephemeral coordination: Redis if needed
- Event transport: Kafka if the platform already uses it, otherwise a managed queue/event bus
- Object storage: S3-compatible if artifacts are later attached

## 7.2 Frontend production architecture

Retain the current model-driven UI pattern, but add:

- API client layer
- auth/session layer
- query/mutation management
- error boundary strategy
- route-level code splitting
- permissions-aware UI actions

## 7.3 Backend service architecture

Recommended modules:

- `auth`
- `tenancy`
- `templates`
- `workflows`
- `versions`
- `validation`
- `promotions`
- `activity`
- `audit`
- `chat-generation`
- `execution-integration`

## 7.4 Persistence architecture

Use PostgreSQL as the source of truth.

Core tables:

- organizations
- tenants / workspaces
- users
- roles / permissions
- templates
- workflows
- workflow_versions
- environment_bindings
- validation_runs
- promotions
- activity_events
- audit_records
- chat_requests
- chat_outputs

Store workflow JSON as versioned structured documents, but index key metadata relationally.

## 7.5 Event architecture

Separate:

- authoring events
- operational runtime events
- notification events

Operational events should be ingested through a durable event pipeline, normalized, and exposed to the UI via:

- server-sent events
- WebSockets
- polling fallback

## 7.6 Execution architecture

Important production decision:

The product should **not** execute workflow logic inside the browser or directly inside the authoring API.

Recommended model:

- Workflow Studio authors the canonical workflow definition
- a publication step generates an execution-ready payload
- the execution/orchestration runtime consumes that payload
- runtime status/events flow back into Workflow Studio

This keeps authoring and execution decoupled.

---

## 8. Workflow execution strategy

This is the single most important production design choice.

Three possible approaches:

### Option A — Integrate with an existing workflow/orchestration platform

Best if DetectX already has:

- a workflow engine
- Kafka-driven case lifecycle processing
- rule engines or orchestration services

Pros:

- fastest path to live value
- reuses operational investment
- avoids building a workflow engine from scratch

Cons:

- adapter complexity
- model translation layer required

### Option B — Build a thin DetectX workflow runtime

Only appropriate if no viable orchestration layer exists and the workflows are operationally narrow.

Pros:

- full product control
- tightly aligned model

Cons:

- high implementation and support cost
- larger correctness and reliability burden
- substantially expands project scope

### Option C — Hybrid translation model

Recommended default.

Use Workflow Studio as:

- the authoring and governance surface
- the canonical versioned model

Then translate published workflows into:

- runtime rules
- routing configurations
- downstream integration payloads

This is the most pragmatic production path unless there is a strong reason to build an execution engine.

### Recommendation

Use **Option C** unless platform constraints strongly favor Option A.

Do **not** treat the next implementation project as a mandate to build a general-purpose workflow engine.

---

## 9. API blueprint

The next Codex project should implement real APIs early.

Recommended resource model:

### 9.1 Templates

- `GET /templates`
- `GET /templates/:templateId`
- `POST /templates`
- `POST /templates/:templateId/create-draft`

### 9.2 Workflows

- `GET /workflows`
- `GET /workflows/:workflowId`
- `GET /workflows/:workflowId/versions`
- `GET /workflows/:workflowId/versions/:versionId`
- `POST /workflows/:workflowId/drafts`
- `PATCH /workflows/:workflowId/drafts/:versionId`

### 9.3 Validation

- `POST /workflows/:workflowId/versions/:versionId/validate`
- `GET /workflows/:workflowId/versions/:versionId/validation`

### 9.4 Promotion

- `POST /workflows/:workflowId/versions/:versionId/promote/uat`
- `POST /workflows/:workflowId/versions/:versionId/promote/production`
- `POST /workflows/:workflowId/versions/:versionId/rollback`

### 9.5 Diff and history

- `GET /workflows/:workflowId/diff?from=:a&to=:b`
- `GET /workflows/:workflowId/activity`
- `GET /workflows/:workflowId/audit`

### 9.6 Chat / AI

- `POST /chat/workflow-update`
- `POST /chat/workflow-generate`

All AI routes must:

- validate input context
- validate output schema
- not apply changes directly to production

---

## 10. Auth, RBAC, and tenancy

Production delivery is blocked without this layer.

### 10.1 Authentication

Use enterprise SSO-compatible auth from the start:

- OIDC / SAML via platform identity provider

### 10.2 Roles

Minimum roles:

- Viewer
- Editor
- Validator / Reviewer
- Publisher
- Admin

### 10.3 Action controls

Example permission rules:

- viewers cannot edit or promote
- editors can create drafts and run validation
- validators can approve UAT readiness
- publishers can promote to production
- admins can manage templates, org settings, and rollback access

### 10.4 Tenancy

At minimum:

- organization scoping
- tenant/workspace scoping
- row-level isolation in persistence
- access checks on every workflow/template/version route

---

## 11. Validation and governance

The validation system in production must expand beyond structural checks.

### 11.1 Structural validation

Carry forward existing POC checks:

- duplicate IDs
- missing node references
- orphaned/unreachable nodes
- missing terminal states
- missing app views where required

### 11.2 Semantic validation

Add:

- invalid routing combinations
- missing execution config
- unsupported runtime translation
- invalid escalation threshold metadata
- cycles that violate platform policy

### 11.3 Governance validation

Add:

- required approvals present
- environment promotion prerequisites met
- required reviewer sign-off complete
- policy exceptions explicitly recorded

### 11.4 Promotion gates

Production promotion should require:

- successful structural validation
- successful semantic validation
- required approval chain completion
- resolved blocking warnings where policy requires it

---

## 12. Versioning, approvals, and rollback

The production system should preserve the POC’s draft-first safety model, but formalize it.

### 12.1 Required states

- template
- draft
- validation pending
- validated
- uat active
- production active
- archived
- rolled back

### 12.2 Promotion model

Recommended:

- Draft -> UAT Candidate
- UAT Candidate -> UAT Active
- UAT Active -> Production Candidate
- Production Candidate -> Production Active

This may collapse in UI presentation, but the internal model should preserve these distinct approval steps.

### 12.3 Rollback model

Rollback must:

- restore a previously approved immutable version
- create a clear audit record
- emit operational events
- update environment binding atomically

---

## 13. AI-assisted editing in production

This should be treated as a controlled subsystem, not a convenience feature.

### 13.1 Production requirements

- provider abstraction
- structured output only
- output validation before apply
- role-based access to AI edit features
- prompt and output logging
- redaction of sensitive context where required
- replayable failed generation traces

### 13.2 Safe apply model

AI output should only:

- create a draft
- update a draft
- propose a diff for review

AI must never:

- publish directly
- bypass validation
- bypass approval controls

### 13.3 Suggested delivery order

1. stabilize backend patch-application service
2. implement provider-agnostic generation contract
3. add mock backend generator
4. add OpenAI provider
5. add tracing, safety checks, and operator controls

---

## 14. Observability and operations

Production readiness requires first-class operational visibility.

### 14.1 Logging

Log:

- API requests
- validation runs
- promotions
- rollback actions
- chat-generation requests and failures
- execution-translation jobs

### 14.2 Metrics

Track:

- API latency
- validation duration
- promotion success/failure rate
- event ingestion lag
- UI load and mutation failure rates
- AI generation success/failure rate

### 14.3 Tracing

Use distributed tracing across:

- frontend mutation initiation
- backend workflow operations
- execution translation
- event ingestion
- AI generation path

### 14.4 Alerting

Alert on:

- failed production promotions
- rollback failures
- event ingestion failure
- high API error rate
- AI failure spikes
- tenant isolation/security violations

---

## 15. Security and compliance

This area is mandatory for a live production system.

### 15.1 Core security requirements

- encrypted transport everywhere
- encrypted secrets management
- least-privilege service accounts
- secure session handling
- CSRF/XSS protection as appropriate
- rate limiting on sensitive routes

### 15.2 Data protection

- classify workflow and case-adjacent data
- define retention periods
- redact sensitive data from logs and prompts
- enforce tenant-isolated data access

### 15.3 Auditability

All governance-relevant actions must be captured as immutable audit records.

This includes:

- who changed what
- when it changed
- which version was promoted
- which validations ran
- who approved
- whether AI was involved in the change

---

## 16. Testing strategy

The next project should not rely on manual demo verification.

### 16.1 Frontend tests

- component tests for panels and workflow rendering
- state/store tests for promotion and draft flows
- integration tests for chat-edit and reset-layout behavior
- end-to-end tests for key authoring journeys

### 16.2 Backend tests

- unit tests for validation rules
- unit tests for diff generation and patch application
- contract tests for APIs
- persistence tests for version lineage and promotion logic
- auth/RBAC tests

### 16.3 Systems tests

- end-to-end promotion path
- rollback path
- event ingestion path
- runtime translation path
- AI structured output validation path

### 16.4 Non-functional tests

- performance/load tests
- resilience/failure-mode tests
- security tests
- tenant-isolation tests

---

## 17. Delivery phases for the next Codex project

This is the recommended implementation order.

## Phase 1 — Production foundation

Build:

- backend service skeleton
- PostgreSQL schema
- auth scaffolding
- tenant-aware domain model
- API framework
- frontend API client seam

Exit criteria:

- authenticated app shell works
- workflows/templates/versions can be persisted and retrieved through real APIs

## Phase 2 — Real persistence and governance core

Build:

- workflow/template/version services
- draft-first persistence
- immutable versioning
- validation service
- promotion service
- audit logging

Exit criteria:

- drafts, validation, version history, promotion, and rollback work against real persistence

## Phase 3 — Production-grade frontend integration

Build:

- replace seed-backed flows with API-backed flows
- role-aware UI actions
- loading/error states
- query invalidation/mutation strategy
- improved diff and validation UX

Exit criteria:

- UI no longer depends on local mock persistence for core authoring workflows

## Phase 4 — Runtime/event integration

Build:

- real activity/event ingestion
- live environment data path
- translation to runtime/execution payload
- event streaming to frontend

Exit criteria:

- UAT and Production views reflect live backend-managed data paths

## Phase 5 — AI productionization

Build:

- provider abstraction
- structured generation backend
- output validation and logging
- feature flags and RBAC controls
- prompt/output observability

Exit criteria:

- AI edits safely create or update drafts through validated structured output

## Phase 6 — Hardening and release readiness

Build:

- observability
- performance improvements
- resilience/failure handling
- security hardening
- load testing
- documentation/runbooks

Exit criteria:

- release checklist passes for security, operability, and support readiness

---

## 18. Repo and workstream recommendation for the next project

The next Codex project should likely use one repository or monorepo workspace with clearly separated packages/apps:

- `apps/web`
- `apps/api`
- `packages/domain`
- `packages/shared-types`
- `packages/config`

Reasoning:

- shared workflow contracts must remain synchronized
- validation and patch contracts should not drift between frontend and backend
- AI structured-output schemas should be shared

If platform constraints require separate repos, shared schema packages still need a disciplined release/versioning model.

---

## 19. Definition of production-ready

DetectX Workflow Studio is production-ready only when:

- authenticated users can load tenant-scoped workflows through real APIs
- drafts are durably persisted
- workflow versions are immutable and auditable
- validation blocks invalid promotions
- rollback works against real environment bindings
- UAT and Production data are no longer mock-only
- AI-assisted editing is draft-scoped, validated, and governed
- logs, metrics, traces, and alerts are operational
- security, RBAC, and tenancy controls are enforced
- automated tests cover the critical authoring and promotion paths

---

## 20. Explicit non-goals for the next project

To avoid accidental scope blowout, the next Codex project should still avoid:

- building a generic BPMN suite
- building an unrestricted freeform diagram editor
- building a fully general workflow engine unless platform analysis proves it is necessary
- adding multi-user collaborative editing before governance, persistence, and version safety are stable
- enabling direct AI-to-production publishing

---

## 21. Recommended first task for the next Codex project

The first task in the next implementation effort should be:

**Stand up the production backend skeleton and replace local workflow/template/version persistence with authenticated, tenant-aware PostgreSQL-backed APIs while preserving the current draft-first authoring model.**

This is the highest-leverage move because every other production concern depends on it:

- validation
- promotion
- audit
- live environment binding
- AI safe apply

Without this foundation, the rest of the work remains POC-only behavior.
