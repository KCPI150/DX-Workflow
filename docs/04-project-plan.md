# DetectX Workflow Studio — Project Plan

## 1. Purpose

This document defines the implementation plan for the DetectX Workflow Studio POC.

It translates the PRD, architecture, design guide, sample models, and LLM integration guidance into a practical build sequence for Codex.

This document is authoritative for:

- implementation phases
- workstream order
- milestone definition
- delivery priorities
- demo readiness criteria
- what “done” means for the POC

This is a build plan for a UI/UX-only prototype. It is not a human project-management document and does not attempt to estimate staffing or timelines.

---

## 2. Build objective

Build a polished, desktop-first, front-end-only POC for DetectX Workflow Studio that demonstrates:

- a JSON-driven workflow canvas
- rich workflow nodes with embedded live metrics
- 3 built-in templates
- simulated live updates modeled after WebSockets/Kafka
- clickable node drill-down into a detail workbench view
- template-first, draft-first workflow editing
- version history and diff
- Simulation, UAT, and Production modes
- validation and promotion flow
- chat-based workflow editing
- optional OpenAI-backed structured generation behind a feature flag

The build should prioritize product credibility and demo quality over backend completeness.

### 2.1 Current implementation status

As of the current source baseline, the following work is already implemented in the POC:

- app shell with a monitoring-first header and `View | Edit` mode split
- template gallery and baked-in template loading
- JSON-driven workflow canvas with custom nodes and edges
- draggable nodes plus reset-layout control
- detail drawer, activity feed, JSON inspector, versions panel, and validation panel
- Simulation / UAT / Production environment switching
- draft-first save flow, promotion flow, version comparison, and restore-as-draft
- mock live updates and mock chat editing

Still deferred:

- live OpenAI-backed generation
- extraction of the repository layer into separate files
- bundle splitting / chunk optimization

---

## 3. Implementation principles

### 3.1 Build the product shell before advanced behaviors

Start by making the app structure, layout, and workflow rendering stable before adding live data, chat, versioning, and promotion behavior.

### 3.2 Keep the canonical model central

All major behaviors should operate on the canonical workflow model, not directly on the graph-rendering library state.

### 3.3 Prefer deterministic demo behavior

Mocked services should be used first. OpenAI-backed generation should be added only after the mock flow is reliable.

### 3.4 Ship visible value in layers

Each phase should leave the app in a coherent, demoable state even if later phases remain incomplete.

### 3.5 Use built-in templates early

The baked-in templates should be implemented early because they anchor the rest of the system and reduce ambiguity across rendering, versioning, and chat editing.

---

## 4. Build scope summary

The POC should include:

- app shell and layout
- template gallery
- workflow canvas
- custom nodes and edges
- embedded node metrics
- detail drawer
- mocked event simulation
- activity feed
- JSON/debug view
- draft/template save model
- version history and compare
- validation panel
- environment switching
- promotion flow
- mock chat editing
- optional OpenAI-backed structured generation

The POC should not include:

- real backend APIs
- real authentication
- real persistence beyond local mock/localStorage
- real production/UAT integrations
- real Kafka/WebSocket infrastructure
- uncontrolled direct production editing

---

## 5. Technical baseline

Codex should implement using:

- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- React Flow
- Zustand
- local seed data plus in-memory repositories
- optional localStorage persistence
- feature-flagged OpenAI mode

---

## 6. Required built-in templates

The build must include the following baked-in templates from the start:

### 6.1 Standard Audit Flow
General-purpose audit intake, triage, investigation, review, and closure.

### 6.2 High-Risk Escalation Flow
Conditional routing to escalated review for high-value/high-risk work.

### 6.3 Evidence Collection & Rework Flow
Evidence-request flow with wait states and return loops.

These templates should be available in the Template Gallery and represented in seed models.

---

## 7. Recommended workstreams

The implementation should be organized into the following workstreams.

### 7.1 App shell and layout
Create the overall application structure and navigation.

### 7.2 Workflow rendering
Render workflows from JSON using custom nodes and custom edges.

### 7.3 Metrics and simulation
Add live metric overlays and mocked event behavior.

### 7.4 Detail and operational context
Add node detail drawer and activity feed.

### 7.5 Persistence, templates, and versions
Implement draft/template save model, version history, and comparison.

### 7.6 Validation and environment flow
Implement Simulation/UAT/Production mode handling, validation, and promotion paths.

### 7.7 Chat editing
Implement mock chat-based workflow editing.

### 7.8 OpenAI-backed structured generation
Implement feature-flagged OpenAI mode after mock chat flow is stable.

### 7.9 Visual polish
Refine interaction quality, motion, and demo readiness.

---

## 8. Recommended implementation phases

## Phase 1 — Foundation and application shell

### Goal
Create a stable application frame and seed the canonical data model.

### Deliverables
- top-level app shell
- desktop-first adaptive layout
- header + conditional rails structure
- routing or view structure if needed
- Zustand store setup
- repository interfaces
- seed data bootstrapping
- environment context and explicit workspace mode toggle

### Must-have outputs
- app launches cleanly
- template/workflow can be loaded from seed data
- right rail tabs exist, even if some are placeholder states
- overall layout reflects final product direction
- monitoring view remains usable without exposing editing controls by default

### Done criteria
- the app shell is stable
- seed data loads correctly
- user can switch between at least the 3 built-in templates or instantiated workflows
- the basic information architecture is visible

---

## Phase 2 — Template Gallery and workflow loading

### Goal
Make templates a real entry point into the product.

### Deliverables
- Template Gallery view or modal
- Template Card component
- Template Preview component
- “Create draft from template” flow
- template metadata rendering
- seed integration for the 3 required templates

### Must-have outputs
- all 3 baked-in templates visible
- selecting a template creates an editable draft instance
- derived workflow metadata is populated

### Done criteria
- user can choose a template and enter the editor with a new draft
- no blank-canvas dependency exists for the main demo path

---

## Phase 3 — Workflow canvas rendering

### Goal
Render workflows from canonical JSON models using custom visual treatment.

### Deliverables
- React Flow integration
- workflow transformer
- custom node components
- custom edge components
- node selection behavior
- fit-to-view and zoom/pan support
- stable layout handling from seed models

### Must-have outputs
- all three templates render correctly
- node types are visually distinct
- edge types are visually distinct
- labels and metrics areas have appropriate structure

### Done criteria
- workflow canvas is readable and stable
- rendered graph is clearly driven by workflow JSON
- the product no longer looks like a skeleton layout

---

## Phase 4 — Rich nodes and detail drawer

### Goal
Turn nodes into operational objects rather than placeholders.

### Deliverables
- node metrics display
- node status styling
- hover and selection behavior
- detail drawer
- node-specific workbench content
- environment-aware detail context

### Must-have outputs
- clicking a node opens a detail drawer
- nodes show metrics like open cases and total value
- node states such as warning/critical are visible

### Done criteria
- the canvas can communicate state and workload at a glance
- node drill-down feels credible

---

## Phase 5 — Simulated live updates and activity feed

### Goal
Make the product feel alive and operational.

### Deliverables
- mock event stream service
- metric delta updates
- case movement events
- escalation events
- node highlight behavior on update
- activity feed panel
- scenario controls

### Suggested scenarios
- Normal Operations
- Backlog Surge
- High-Risk Spike
- Escalation Storm
- SLA Recovery

### Must-have outputs
- metrics change without refresh
- activity feed updates continuously
- scenario selection changes event behavior
- at least one edge/node animation reflects active operational flow

### Done criteria
- the product feels live, not static
- demo operator can start/stop/reset scenarios

---

## Phase 6 — JSON view and debug surfaces

### Goal
Expose the underlying model enough to support trust, debugging, and demos.

### Deliverables
- JSON tab
- model inspection panel
- raw workflow view
- current version metadata view
- optional developer toggle for extra debug context

### Must-have outputs
- user can inspect current workflow JSON
- workflow version metadata is visible
- debug mode can support later chat-generation troubleshooting

### Done criteria
- the product is demonstrably model-driven
- workflow changes can be tied back to JSON structure

---

## Phase 7 — Persistence model, drafts, templates, and save flow

### Goal
Implement the safe editing model.

### Deliverables
- in-memory repositories for templates/workflows/versions
- optional localStorage persistence
- Save as new draft
- Save as template
- Update current draft
- create workflow from template
- clone existing version into draft
- draft/source metadata display

### Must-have outputs
- editing does not directly overwrite production
- save flows reflect draft-first behavior
- user templates can be represented
- local reload can preserve state if localStorage mode is enabled

### Done criteria
- the editor feels safe by default
- template-first and draft-first behavior is visible in the product

---

## Phase 8 — Version history and diff

### Goal
Make workflow evolution inspectable and reversible.

### Deliverables
- Version History panel
- version list item components
- compare view
- structured diff summary
- restore action
- compare against UAT/Production action

### Must-have outputs
- user can see version lineage
- diffs summarize nodes/edges added, removed, or updated
- a prior version can be restored or re-promoted

### Done criteria
- the user can understand what changed and go back if needed
- change confidence is materially improved

---

## Phase 9 — Validation system

### Goal
Implement design-time safety checks before promotion and after edits.

### Deliverables
- validation service
- validation tab/panel
- ambient validation status in left rail and key flows
- validation messages tied to workflow elements when relevant

### Minimum validation checks
- duplicate node IDs
- duplicate edge IDs
- missing edge references
- missing terminal node
- orphaned nodes
- unreachable nodes
- invalid conditional/escalation paths
- missing appView on applicable nodes

### Must-have outputs
- validation runs after edits and before promotion
- warnings and failures are clearly differentiated
- failed validation blocks promotion

### Done criteria
- the system can prevent obviously invalid workflows from progressing

---

## Phase 10 — Environment model and promotion flow

### Goal
Make Simulation, UAT, and Production first-class experiences.

### Deliverables
- environment switcher
- environment badges
- Simulation mode behavior
- UAT mode behavior
- Production mode behavior
- promotion modal
- Draft → UAT flow
- UAT → Production flow
- rollback awareness in UI

### Must-have outputs
- Simulation is editable and event-rich
- UAT feels like controlled pre-production validation
- Production is read-only except via promotion
- promotion requires validation result review

### Done criteria
- environment separation is obvious and believable
- production protection is visible in the UX

---

## Phase 11 — Mock chat editing

### Goal
Enable conversational workflow editing without external dependencies.

### Deliverables
- chat panel
- suggested prompts
- mock interpreter service
- patch application pipeline
- change summary card
- activity entries for chat edits
- post-edit validation trigger

### Must-have outputs
- user can enter commands like rename/add escalation/add return path
- mock interpreter produces structured patch operations
- patches update the workflow and re-render the canvas
- user sees concise change summary

### Done criteria
- chat editing works reliably for core demo cases
- the feature feels product-native rather than experimental

---

## Phase 12 — OpenAI-backed structured generation

### Goal
Add optional live LLM-backed workflow generation and editing.

### Dependency
This phase should only begin once mock chat editing, patch application, and validation are already stable.

### Deliverables
- `WorkflowGenerationService` abstraction
- OpenAI-backed generator implementation
- prompt builder
- schema guide integration
- structured response parser
- feature flag/config toggle
- error and failure states in UI
- validation before apply
- support for:
  - full workflow generation
  - patch operation generation

### Must-have outputs
- OpenAI mode can be enabled without changing the UI model
- model returns structured output only
- output is parsed and validated before apply
- invalid output is blocked safely

### Done criteria
- a valid chat request can update the workflow in OpenAI mode
- failures are surfaced without damaging current state

### Reference
This phase must follow `06-llm-integration.md`.

---

## Phase 13 — Visual polish and demo hardening

### Goal
Refine the product into a stakeholder-ready demo.

### Deliverables
- motion refinement
- better empty/loading states
- improved spacing and typography
- environment-specific polish
- activity feed tuning
- scenario tuning
- improved compare and validation presentation
- final visual consistency sweep

### Must-have outputs
- the UI feels coherent and premium
- no part of the app feels like an unstyled placeholder
- common demo flows are smooth and deterministic

### Done criteria
- the product is ready for presentation without relying on explanation to fill obvious UX gaps

---

## 9. Concrete build order

Codex should implement in roughly this order:

1. app shell and layout
2. seed data and repositories
3. template gallery
4. workflow renderer
5. custom nodes and edges
6. detail drawer
7. simulated metrics and activity feed
8. JSON/debug panel
9. save model and drafts/templates
10. version history and diff
11. validation system
12. environment switcher and promotion flow
13. mock chat editing
14. OpenAI-backed structured generation
15. polish and demo hardening

This order is important because later behaviors depend on the earlier model and rendering foundations.

---

## 10. File and module creation order

The following creation sequence is recommended.

### 10.1 Seed and model files first
- seed templates
- sample workflows
- types/models
- repository interfaces

### 10.2 Shell and store
- app shell
- layout components
- Zustand store
- selectors/actions

### 10.3 Workflow rendering
- transformer
- canvas
- node components
- edge components

### 10.4 Context and operations
- detail drawer
- activity feed
- scenario controls
- JSON/debug tab

### 10.5 Persistence and governance
- template repository
- workflow/version repositories
- save flows
- version history
- diff
- validation
- promotion

### 10.6 Conversational editing
- mock chat interpreter
- patch applier
- chat panel
- change summary

### 10.7 LLM integration
- generation service abstraction
- OpenAI implementation
- prompt builder
- parser
- guarded apply

---

## 11. Required milestone states

The build should reach the following milestone states.

### Milestone A — Viewable shell
The product loads and shows the overall layout.

### Milestone B — Template-driven visualization
A built-in template can be selected and rendered on the workflow canvas.

### Milestone C — Operational workflow
Nodes show metrics, can be clicked, and update through simulated events.

### Milestone D — Safe editing foundation
Drafts, versions, validation, and environments exist.

### Milestone E — Conversational editing
Mock chat editing updates the workflow predictably.

### Milestone F — AI-assisted editing
OpenAI mode works behind a feature flag and validates output before apply.

### Milestone G — Demo-ready product
The whole flow is polished enough for stakeholder demos.

---

## 12. Test checklist

The POC should be verified against the following checks.

### 12.1 Template checks
- all 3 built-in templates appear
- template metadata is correct
- creating a draft from each template works

### 12.2 Canvas checks
- all template workflows render
- node and edge types are visually distinct
- zoom/pan and fit-to-view work
- selecting nodes is stable

### 12.3 Metric and simulation checks
- metrics update in place
- activity feed updates
- scenarios alter event behavior
- nodes visually respond to updates

### 12.4 Persistence checks
- draft save works
- save as template works
- update current draft works
- state persistence works if localStorage mode is enabled

### 12.5 Versioning checks
- version history lists entries correctly
- compare shows meaningful changes
- restore action behaves correctly

### 12.6 Validation checks
- known invalid models trigger validation
- failed validation blocks promotion
- warnings are displayed clearly

### 12.7 Environment and promotion checks
- Simulation/UAT/Production can be viewed
- Production is read-only
- Draft → UAT works
- UAT → Production works
- promotion shows summary and validation context

### 12.8 Chat editing checks
- mock chat updates workflow via structured patch operations
- summaries display
- workflow re-renders correctly
- post-edit validation runs

### 12.9 OpenAI mode checks
- OpenAI mode can be enabled/disabled
- structured output parses correctly
- invalid output is blocked
- valid output updates the workflow

---

## 13. Demo checklist

The final POC should support the following demo flows smoothly.

### Demo flow 1 — Start from template
- open Template Gallery
- choose Standard Audit Flow
- create a new draft
- view the canvas and metrics

### Demo flow 2 — Observe live operations
- start Backlog Surge scenario
- watch metrics update
- open node detail drawer
- inspect activity feed

### Demo flow 3 — Edit by chat
- add escalation path by chat
- see workflow update
- inspect JSON and validation result

### Demo flow 4 — Save and compare
- save as new draft
- compare against current Production
- inspect version history

### Demo flow 5 — Validate and promote
- switch to UAT
- review validation
- promote to Production
- show protected production state

### Demo flow 6 — Optional AI-backed edit
- enable OpenAI mode
- request a structured change
- validate and apply safely

---

## 14. Priority guidance for Codex

If implementation pressure forces prioritization, use this order:

1. template gallery
2. workflow canvas
3. rich nodes and detail drawer
4. simulated live updates
5. draft-first save model
6. version history and diff
7. validation
8. environment separation and promotion
9. mock chat editing
10. OpenAI-backed structured generation
11. final polish

This preserves the strongest demo path earliest.

---

## 15. Definition of done for the POC

The POC is done when:

- the app has a coherent shell and layout
- the 3 baked-in templates are available and instantiable
- workflows render from JSON using custom nodes and edges
- nodes display operational metrics
- mocked live events update the workflow meaningfully
- clicking nodes opens a credible detail drawer
- workflows can be saved as drafts/templates
- version history and diff are visible
- validation works and influences promotion
- Simulation, UAT, and Production are implemented as distinct modes
- promotion flow is present and Production is protected
- mock chat editing works end to end
- OpenAI mode is optionally supported behind a feature flag
- the overall experience is polished enough for stakeholder evaluation

---

## 16. Final implementation note

Implementation must follow the full document pack together:

- `01-prd.md`
- `02-architecture.md`
- `03-design-guide.md`
- `04-project-plan.md`
- `05-sample-models.md`
- `06-llm-integration.md`

Where documents overlap:

- the PRD defines scope
- architecture defines structure
- design guide defines UX direction
- this project plan defines sequence
- sample models define canonical examples
- the LLM guide defines AI integration behavior
