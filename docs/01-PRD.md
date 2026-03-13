# DetectX Workflow Studio — Product Requirements Document

## 1. Product overview

DetectX Workflow Studio is a UI/UX-driven workflow visualization and editing experience for audit operations. It is intended to make complex operational workflows visible, editable, testable, and safe to evolve.

The product combines:

- a live workflow canvas
- rich workflow nodes with embedded operational metrics
- simulated live execution behavior
- chat-driven workflow editing
- template-based workflow creation
- draft-first persistence and versioning
- UAT validation prior to production promotion

This POC is not a full execution engine. It is a front-end product prototype designed to validate the usability, visual language, information architecture, and interaction model for workflow-driven audit operations.

### 1.1 Current POC clarification

The current source implementation adds the following concrete behavior that should be treated as part of the active POC baseline:

- all three baked-in templates end in a circular closure gateway followed by 3 terminal outcomes:
  - `Close-Approve`
  - `Close-Return`
  - `Close-Return with Warning`
- terminal outcome nodes are metrics-bearing process/status nodes:
  - the canvas shows today processed count and today processed value
  - the details panel shows `Today`, `This week`, and `This month` for both count and value
- the application shell is monitoring-first:
  - `View` mode shows the workflow canvas and node details for operational monitoring
  - `Edit` mode exposes workflow authoring, simulation, versioning, validation, promotion, chat, and JSON tools
- the old top-left status summary card has been removed and replaced by a compact global header with product title, environment selector, and mode selector
- workflow nodes can be dragged on the canvas and the connectors remain attached
- the canvas provides a reset-layout action that restores the canonical generated layout
- mock chat editing is implemented and is the only active chat-edit path in the source tree
- OpenAI-backed workflow generation is still deferred and not yet wired into runtime behavior

---

## 2. Problem statement

Traditional workflow visualization approaches such as BPMN are structurally useful but often too dry, technical, and diagram-like for operational users. They communicate process structure but do not communicate live operational status effectively.

DetectX needs a workflow experience that:

- feels modern and productized rather than diagrammatic
- gives immediate operational visibility
- supports guided workflow creation from best-practice templates
- allows safe user-led workflow editing
- supports testing before production deployment
- reduces fear of accidental misconfiguration through draft/version/promotion controls

---

## 3. Product goals

### 3.1 Primary goal

Create a compelling UI/UX-only POC that demonstrates a modern workflow studio for audit use cases.

### 3.2 Secondary goals

Demonstrate that workflow management in DetectX can be:

- visually engaging
- metrics-rich
- JSON-driven
- editable by conversation
- safe through versioning and environment separation
- testable before production release

### 3.3 Non-goals

The following are out of scope for this POC:

- real backend persistence
- real Kafka or WebSocket infrastructure
- real workflow engine execution
- real production/UAT data integration
- authentication and authorization
- full BPMN standards compliance
- multi-user editing/collaboration
- full audit logging for regulatory purposes

---

## 4. Target users

### 4.1 Primary users

- audit operations managers
- audit workflow owners
- compliance process owners
- implementation and onboarding teams configuring client workflows

### 4.2 Secondary users

- senior reviewers
- product stakeholders
- sales/demo teams
- customer success teams explaining workflow capabilities

---

## 5. Core user jobs to be done

Users need to be able to:

- understand where work currently sits across an audit process
- identify overloaded, blocked, or high-risk stages
- inspect key metrics directly on the workflow
- drill into a node-specific detailed work area
- monitor the workflow without being forced into editing tools
- create a new workflow from a trusted template
- modify a workflow safely without breaking production
- test a workflow using simulated or UAT-style data
- compare versions before promoting changes

---

## 6. Product principles

The product should feel:

- safe
- guided
- modern
- operational
- reversible
- testable
- visually rich but not cluttered

The editing model should be:

- template-first
- draft-first
- versioned
- validation-aware
- promotion-gated

The workspace model should be:

- monitoring-first by default
- explicit about entering edit mode
- sparse in view mode and tool-rich only in edit mode

---

## 7. Core product capabilities

### 7.1 Workflow visualization

The system must present workflows as an interactive visual canvas.

The visualization should be structurally inspired by BPMN concepts such as:

- states
- decisions
- conditions
- escalations
- returns/rework loops
- terminal states

However, it must not resemble traditional BPMN diagram tooling.

The canvas must be product-like and operational, not technical and abstract.

### 7.2 Rich workflow nodes

Nodes must display embedded metrics and status indicators.

Example metrics include:

- open case count
- total value of cases
- high-risk count
- overdue count
- average age
- SLA health
- processed outcome count
- processed outcome value

Nodes should communicate state health such as:

- normal
- warning
- critical
- blocked
- active/receiving work

### 7.3 Live update behavior

The POC must simulate real-time operational updates using a mocked event stream modeled after WebSocket/Kafka behavior.

The system must update:

- node metrics
- activity feed
- node health state
- flow movement emphasis

### 7.4 Detail app launch

If applicable, clicking a node must open a corresponding detailed view or workbench.

This should be represented as a right-side detail drawer or panel in the POC.

### 7.5 Chat-driven workflow editing

Users must be able to enter natural-language requests to modify the workflow.

Examples:

- add an escalation path
- rename a step
- add a return loop
- add a condition for high-value cases
- remove a stage
- create a new review step

The POC does not require real LLM integration. A mock interpreter or rule-based layer is sufficient.

### 7.6 JSON-driven workflow model

The canvas must be generated from JSON.

Changes made through chat or UI interactions must update the underlying JSON model, which is then transformed into the rendered workflow.

### 7.7 Templates

The product must include baked-in best-practice workflow templates.

The POC must ship with at least 2–3 built-in templates. Recommended templates:

1. Standard Audit Flow
2. High-Risk Escalation Flow
3. Evidence Collection & Rework Flow

Users must be able to:

- start from a template
- preview the template
- clone an existing workflow into a new draft
- save a customized template

### 7.8 Persistence model

Even though the POC uses mocked/local persistence, the UX and architecture must reflect a real persistence strategy.

The product must distinguish between:

- system templates
- user templates
- drafts
- UAT versions
- production versions
- archived versions

### 7.9 Draft-first save behavior

Editing should not directly mutate the active production workflow.

The default user-safe behavior must be:

- create a new draft
- or save as a new template

This provides rollback and reduces risk if the generated/edited workflow is not what the user intended.

### 7.10 Versioning and rollback

The product must support version-aware workflow management.

Users must be able to:

- see version history
- compare versions
- restore a previous version
- promote a selected version to UAT or Production

### 7.11 Environment separation

The POC must model three environments:

- Simulation
- UAT
- Production

Simulation is used for safe experimentation and demos.  
UAT is used for validation against more realistic mocked data.  
Production is the active published version and is read-only except through explicit promotion flow.

### 7.12 Promotion flow

The product must support staged promotion:

- Draft → UAT
- UAT → Production

Promotions must show:

- version being promoted
- target environment
- change summary
- validation status
- warnings for significant changes

Promotion controls should only be visible in edit mode.

### 7.13 Workspace mode separation

The POC must distinguish between:

- `View` mode for monitoring
- `Edit` mode for authoring

`View` mode should prioritize:

- workflow canvas
- selected-node details
- active environment context

`Edit` mode should additionally expose:

- workflow and template selection
- simulation controls
- chat editing
- JSON inspection
- versions and diff
- validation
- promotion actions

### 7.14 Validation

The product must surface validation results before promotion.

Validation examples:

- orphaned nodes
- unreachable nodes
- missing terminal state
- invalid return loop
- invalid condition
- escalation without threshold/condition
- missing detail app mapping

Validation results must be categorized as:

- passed
- warning
- failed

---

## 8. Core user journeys

### 8.1 Create from template

1. User opens Template Gallery
2. User previews a built-in template
3. User selects a template
4. System creates a new draft from that template
5. User lands in workflow editor

### 8.2 Edit workflow

1. User views workflow canvas
2. User edits through chat
3. System interprets request
4. System updates workflow JSON
5. Canvas redraws with animation
6. Change summary appears
7. User saves as draft/template

### 8.3 Test in simulation

1. User opens a draft
2. User switches to Simulation mode
3. Mock live data runs through workflow
4. User observes metric changes, paths, and activity feed
5. User decides whether to continue editing or promote

### 8.4 Validate in UAT

1. User promotes draft to UAT
2. System runs validation checks
3. Workflow is shown using mocked UAT-style data
4. User compares behavior with expectations
5. User approves or revises

### 8.5 Publish to production

1. User selects approved UAT version
2. User reviews diff vs current production
3. User sees validation status
4. User promotes to Production
5. Previous production version remains available for rollback

### 8.6 Roll back

1. User views version history
2. User selects previous version
3. User compares it to active version
4. User restores or promotes it
5. Active workflow is replaced by selected version

---

## 9. Functional requirements

### FR1 — Render workflow from JSON
The application must render the workflow canvas from a JSON model.

### FR2 — Support multiple node types
The application must support state, decision, escalation, rework/return, and terminal node types.

### FR3 — Support multiple edge types
The application must support normal, conditional, escalation, and return/rework edges.

### FR4 — Embedded metrics
The application must display key metrics inside applicable nodes.

### FR5 — Live updates
The application must simulate live updates to metrics and workflow activity.

### FR6 — Detail drawer
Clicking a node must open a corresponding detail panel or simulated workbench view.

### FR7 — Chat editing
The application must support natural-language workflow editing requests.

### FR8 — JSON transformation
Chat edits must update the underlying workflow JSON and the visual canvas.

### FR9 — Template library
The application must include a built-in template gallery with at least 2–3 templates.

### FR10 — Draft-first editing
Edits must default to creating or updating a draft/template variant rather than changing production directly.

### FR11 — Save actions
The application must support:
- Save as new draft
- Save as template
- Update current draft
- Promote to UAT
- Promote to Production

### FR12 — Version history
The application must display workflow version history.

### FR13 — Compare versions
The application must support visual comparison between versions.

### FR14 — Rollback
The application must allow restoring a prior version.

### FR15 — Environment separation
The application must support Simulation, UAT, and Production modes.

### FR16 — UAT mode
The application must support testing workflows in UAT mode using mocked UAT-style data.

### FR17 — Production mode
The application must treat production as a read-only active environment except for explicit promotion actions.

### FR18 — Validation
The application must perform and display workflow validation checks before promotion.

### FR19 — Promotion flow
The application must support Draft → UAT and UAT → Production promotion paths.

### FR20 — Activity feed
The application must display operational and editing activity in a feed.

---

## 10. Non-functional requirements

### NFR1 — UI/UX-only POC
All backend behavior may be mocked/local.

### NFR2 — Demo quality
The result must be polished enough for stakeholder demos.

### NFR3 — Smoothness
The application should feel responsive and animated without obvious lag on a modern laptop.

### NFR4 — Clear modularity
Code should be organized so that real services can later replace mocks.

### NFR5 — Desktop-first
The primary experience should be optimized for desktop screens.

### NFR6 — Readability
Operational information should remain legible despite visual richness.

---

## 11. Template requirements

The POC must include 3 baked-in templates:

### Template A — Standard Audit Flow
A general-purpose workflow for standard intake, review, investigation, and closure.

### Template B — High-Risk Escalation Flow
A workflow with conditional routing and explicit senior-review escalation.

### Template C — Evidence Collection & Rework Flow
A workflow that models waiting on evidence, resubmission, and return loops.

Each template should include:

- description
- intended use
- node structure
- transitions
- sample metrics
- visual defaults
- recommended tags
- starter chat suggestions

---

## 12. Environments

### 12.1 Simulation
Used for experimentation, demos, and synthetic event-driven behavior. Fully editable.

### 12.2 UAT
Used for pre-production validation with mocked but more realistic data patterns. Editable only through draft/UAT workflow process.

### 12.3 Production
Represents the active workflow configuration. Read-only except for promotion actions.

---

## 13. Success criteria

The POC is successful if a user can:

- start from a template
- see a rich workflow canvas
- observe live metric updates
- click into a node-specific detail experience
- edit the workflow via chat
- save changes as a draft
- compare versions
- test in simulation and UAT mode
- promote a validated version to production
- roll back to a prior version if needed

The POC is also successful if the resulting experience feels clearly more modern, operational, and safe than traditional workflow diagram tools.

---

## 14. Acceptance criteria

1. At least 3 built-in templates are available.
2. A selected template can be instantiated as a new draft.
3. Workflows render from JSON with custom nodes and edges.
4. Nodes display embedded live metrics.
5. Simulated live updates visibly change the workflow state.
6. Clicking a node opens a detail drawer/view.
7. Chat requests modify the workflow structure.
8. Changes can be saved as draft/template variants.
9. Version history and diff are visible.
10. Environment modes for Simulation, UAT, and Production are present.
11. Validation checks appear before promotion.
12. Promotion flow from Draft → UAT and UAT → Production is demonstrated.
13. Production remains protected from casual direct editing.
14. Rollback to a previous version is demonstrated in the UI.
15. The default shell presents a monitoring-first `View` mode, and authoring controls appear only in `Edit` mode.

---

## 15. Scope summary

This POC should prove the viability of a workflow studio that is:

- visually compelling
- metrics-rich
- model-driven
- template-guided
- safe by default
- testable before release
- suitable for future extension into a production-grade workflow product
