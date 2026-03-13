### DetectX Workflow Studio — Architecture Document

### 1. Purpose

This document defines the target technical architecture for the DetectX Workflow Studio UI/UX POC.

The architecture is designed for a front-end-only prototype with mocked persistence and mocked live event streams, while preserving clear boundaries so that real APIs, real data stores, and real event infrastructure can replace the mocked layers later.

The architecture must support:

- JSON-driven workflow rendering  
- custom workflow nodes and edges  
- template-based workflow creation  
- draft/version persistence model  
- environment separation across Simulation, UAT, and Production  
- chat-driven workflow updates  
- validation prior to promotion  
- live metric/activity simulation

---

### 2. Architectural principles

### 2.1 Front-end first, backend-ready  
All persistence and services are mocked locally for the POC, but interfaces should be structured as if real services will later replace them.

### 2.2 Model-driven rendering  
The workflow canvas is not hand-assembled in UI state. It is generated from workflow models stored as JSON.

### 2.3 Safe editing through separation of concerns  
Editing, validation, versioning, and promotion logic should be separated into distinct services/modules.

### 2.4 Environment-aware state  
Simulation, UAT, and Production should be explicit concepts in the state model, not just UI labels.

### 2.5 Template-first and draft-first lifecycle  
New work should typically originate from templates or clones of existing versions, then move through draft and promotion states.

### 2.6 Mode-aware workspace shell
The shell should distinguish between monitoring and authoring. Monitoring should be the default presentation, while editing controls should appear only when the user explicitly enters edit mode.

### 2.7 Replaceable infrastructure seams  
Repositories, event services, promotion services, and validation services should be abstracted behind clean interfaces.

---

### 3. Recommended stack

### 3.1 Core stack  
- React  
- TypeScript  
- Vite  
- Tailwind CSS  
- Framer Motion

### 3.2 Workflow rendering  
Preferred:  
- React Flow

Supporting layout libraries if needed:  
- Dagre  
- ELK.js

### 3.3 State management  
Preferred:  
- Zustand

Alternative:  
- Redux Toolkit

### 3.4 Utilities  
- Zod for schema validation of local models  
- date-fns for date formatting  
- clsx or similar for conditional UI class composition

---

### 4. Application architecture overview

The application can be viewed in six layers:

1. Presentation Layer  
2. View Model / App State Layer  
3. Domain Services Layer  
4. Repository Layer  
5. Mock Infrastructure Layer  
6. Static Seed Data Layer

### 4.1 Presentation Layer  
Contains all UI components:  
- global header with product identity, environment, and mode controls  
- workflow canvas  
- nodes  
- edges  
- chat panel  
- detail drawer  
- template gallery  
- version history  
- diff panel  
- validation panel  
- publish/promote modal  
- activity feed

### 4.2 View Model / App State Layer  
Holds current UI and domain state such as:  
- selected environment  
- workspace mode (`view` or `edit`)  
- active workflow version  
- selected node  
- open drawer/tab  
- live metrics  
- activity feed  
- current chat session  
- validation results

### 4.3 Domain Services Layer  
Contains logic for:  
- model transformation  
- chat interpretation  
- validation  
- promotion rules  
- version diffing  
- event simulation  
- metric aggregation

### 4.4 Repository Layer  
Provides storage-like APIs for:  
- templates  
- workflows  
- versions  
- activity items

In the POC these repositories can be in-memory and optionally mirrored to `localStorage`.

### 4.5 Mock Infrastructure Layer  
Simulates:  
- WebSocket/Kafka-like event streams  
- UAT dataset source  
- persistence latency if useful  
- version promotion lifecycle

### 4.6 Static Seed Data Layer  
Provides:  
- built-in templates  
- sample workflows  
- sample cases  
- seed activity feed  
- seed version history  
- sample chat commands and patches

---

#### 5. High-level module structure

```text  
/src  
 /app  
   App.tsx  
   routes.ts  
 /components  
   /layout  
   /workflow  
   /chat  
   /details  
   /templates  
   /versions  
   /validation  
   /activity  
   /environment  
   /json  
 /domain  
   /models  
   /services  
   /transformers  
   /validators  
   /diff  
 /repositories  
   templateRepository.ts  
   workflowRepository.ts  
   versionRepository.ts  
   activityRepository.ts  
 /mock  
   mockEventStream.ts  
   mockChatInterpreter.ts  
   mockDatasets.ts  
   mockPromotionService.ts  
 /store  
   appStore.ts  
   selectors.ts  
   actions.ts  
 /seed  
   templates.ts  
   workflows.ts  
   versions.ts  
   events.ts  
   chatSamples.ts  
 /utils  
   formatters.ts  
   ids.ts  
   time.ts  
   metrics.ts  
---

### 5.1 Current implementation mapping

The live source tree is intentionally smaller than the ideal target structure above. The current POC implements the following concrete layout:

```text
/src
 /app
   App.tsx
 /components
   /activity
   /chat
   /details
   /environment
   /json
   /layout
   /templates
   /validation
   /versions
   /workflow
 /domain
   /diff
   /models
   /services
   /validators
 /mock
   mockChatInterpreter.ts
   mockEventStream.ts
 /seed
   data.ts
   templates.ts
 /store
   appStore.ts
 /styles
   index.css
 /utils
   clone.ts
   formatters.ts
   ids.ts
```

Implementation note:

- the repository layer is currently collapsed into `store/appStore.ts` plus seed/service modules
- routing is not split into `routes.ts`; the POC is a single-screen application shell
- mock datasets, promotion service files, and separate selector/action files are not yet extracted
- `localStorage` persistence is handled through Zustand persistence middleware
- the shell is implemented as a monitoring-first header + conditional rails layout:
  - `View` mode shows center canvas plus right-side details only
  - `Edit` mode shows the full left authoring rail and the tabbed right rail

## **6. Core domain concepts**

The POC should explicitly model the following concepts.

### **6.1 Template**

A reusable best-practice starting point for workflows.

### **6.2 Workflow**

A concrete workflow definition containing nodes, edges, visual metadata, and operational settings.

### **6.3 Workflow Version**

A snapshot of a workflow at a point in time, with status and environment metadata.

### **6.4 Draft**

An editable workflow version not yet promoted to UAT or Production.

### **6.5 Environment**

A target runtime context:

* Simulation

* UAT

* Production

### **6.6 Activity Event**

An operational or editing event shown in the activity feed.

### **6.7 Validation Result**

The result of static checks over a workflow version.

### **6.8 Promotion Action**

A controlled state transition from one environment/status to another.

### **6.9 Chat Command**

A user instruction intended to modify the workflow.

### **6.10 Patch Operation**

A structured mutation applied to the workflow model.

---

## **7. Domain model overview**

### **7.1 Template model**

type TemplateDefinition = {  
 templateId: string  
 name: string  
 description: string  
 category: 'system' | 'organization' | 'user'  
 tags: string[]  
 complexity: 'simple' | 'moderate' | 'advanced'  
 recommendedFor: string[]  
 starterPrompts: string[]  
 workflow: WorkflowDefinition  
}

### **7.2 Workflow definition model**

type WorkflowDefinition = {  
 workflowId: string  
 name: string  
 description?: string  
 derivedFrom?: string  
 nodes: WorkflowNode[]  
 edges: WorkflowEdge[]  
 layout?: WorkflowLayoutHints  
 metadata?: WorkflowMetadata  
}

### **7.3 Node model**

type WorkflowNode = {  
 id: string  
 type: 'state' | 'decision' | 'escalation' | 'return' | 'terminal'  
 label: string  
 subtitle?: string  
 icon?: string  
 appView?: string  
 metrics?: NodeMetrics  
 visualState?: 'normal' | 'warning' | 'critical' | 'blocked' | 'success'  
 tags?: string[]  
 positionHint?: { x: number; y: number }  
 config?: Record<string, unknown>  
}

### **7.4 Edge model**

type WorkflowEdge = {  
 id: string  
 source: string  
 target: string  
 kind: 'normal' | 'conditional' | 'escalation' | 'return'  
 label?: string  
 condition?: string  
 animated?: boolean  
}

### **7.5 Metrics model**

type NodeMetrics = {  
 openCases?: number  
 totalValue?: number  
 highRisk?: number  
 overdue?: number  
 avgAgeDays?: number  
 slaBreached?: number  
}

### **7.6 Version model**

type WorkflowVersion = {  
 versionId: string  
 workflowId: string  
 name: string  
 versionNumber: number  
 parentVersionId?: string  
 environment: 'simulation' | 'uat' | 'production'  
 status: 'template' | 'draft' | 'uat' | 'production' | 'archived'  
 changeSummary: string  
 createdBy: string  
 createdAt: string  
 updatedAt: string  
 workflow: WorkflowDefinition  
 validation: ValidationResult  
}

### **7.7 Validation model**

type ValidationResult = {  
 status: 'passed' | 'warning' | 'failed'  
 messages: ValidationMessage[]  
}

type ValidationMessage = {  
 code: string  
 severity: 'info' | 'warning' | 'error'  
 message: string  
 nodeId?: string  
 edgeId?: string  
}

### **7.8 Activity model**

type ActivityItem = {  
 id: string  
 type: 'metric-update' | 'case-move' | 'chat-edit' | 'save' | 'promotion' | 'validation'  
 timestamp: string  
 title: string  
 description: string  
 relatedNodeId?: string  
 relatedVersionId?: string  
}

### **7.9 Chat interpretation model**

type ChatCommandResult = {  
 summary: string  
 patchOperations: WorkflowPatchOperation[]  
 previewDiff?: VersionDiff  
}

### **7.10 Patch operation model**

type WorkflowPatchOperation =  
 | { op: 'add-node'; node: WorkflowNode }  
 | { op: 'update-node'; nodeId: string; changes: Partial<WorkflowNode> }  
 | { op: 'remove-node'; nodeId: string }  
 | { op: 'add-edge'; edge: WorkflowEdge }  
 | { op: 'update-edge'; edgeId: string; changes: Partial<WorkflowEdge> }  
 | { op: 'remove-edge'; edgeId: string }  
 | { op: 'rename-workflow'; name: string }  
---

### **8. Repository architecture**

Repositories should expose interfaces that behave like real data access layers even when using local mock storage.

### **8.1 Template repository responsibilities**

* list all templates

* retrieve a template by ID

* save user-defined template

* clone a template into a draft

### **8.2 Workflow repository responsibilities**

* list workflows

* retrieve latest draft/UAT/production version for a workflow

* save a draft

* update a draft

* archive a version

### **8.3 Version repository responsibilities**

* retrieve version history

* compare versions

* restore prior version

* mark version active for a target environment

### **8.4 Activity repository responsibilities**

* append activity items

* list recent items

* filter by workflow/environment/version

### **8.5 Suggested persistence behavior**

For the POC:

* use in-memory store as source of truth

* optionally persist to `localStorage`

* preload seed data from static files

---

## **9. Service architecture**

### **9.1 Workflow transformation service**

Responsible for converting `WorkflowDefinition` into React Flow nodes and edges.

Responsibilities:

* map node type to component type

* derive styling attributes

* apply layout hints

* transform metrics into render props

* mark active/animated edges

Suggested file:

* `workflowTransformer.ts`

### **9.2 Template service**

Responsible for:

* listing system templates

* creating workflow drafts from templates

* cloning existing versions into new drafts/templates

Suggested file:

* `templateService.ts`

### **9.3 Chat interpreter service**

Responsible for:

* accepting user text

* matching command intent

* generating patch operations

* returning a summary and optional diff preview

For the POC this can be rule-based or mocked.

Suggested file:

* `mockChatInterpreter.ts`

### **9.4 Patch application service**

Responsible for:

* applying patch operations to workflow JSON

* preserving immutability

* returning updated workflow model

Suggested file:

* `workflowPatchService.ts`

### **9.5 Validation service**

Responsible for running checks such as:

* unreachable nodes

* orphaned nodes

* missing terminal state

* invalid condition text

* escalation edge without condition/label

* missing app mapping

Suggested file:

* `validationService.ts`

### **9.6 Versioning service**

Responsible for:

* generating new versions

* incrementing version numbers

* linking parent-child versions

* generating change summaries

Suggested file:

* `versioningService.ts`

### **9.7 Diff service**

Responsible for comparing two workflow versions and producing structured diff output.

Suggested file:

* `diffService.ts`

### **9.8 Promotion service**

Responsible for:

* promoting draft to UAT

* promoting UAT to Production

* enforcing gating rules

* recording activity

* preserving previous production version for rollback

Suggested file:

* `promotionService.ts`

### **9.9 Mock event stream service**

Responsible for emitting:

* metric updates

* case movement events

* escalation events

* SLA breach/recovery changes

Suggested file:

* `mockEventStream.ts`

### **9.10 Metrics aggregation service**

Responsible for:

* calculating node metrics from simulated case data

* recalculating after event emissions

* providing formatted values to UI

Suggested file:

* `metricsService.ts`

---

## **10. Rendering pipeline**

The rendering pipeline should be explicit.

### **10.1 Pipeline stages**

1. Load versioned workflow definition

2. Validate model

3. Transform workflow definition into visual graph model

4. Merge live metric overlays

5. Render React Flow nodes/edges

6. Apply interaction state overlays

7. Update detail/activity/chat panels based on selection and events

### **10.2 Important architectural rule**

The rendered graph must remain a projection of the canonical workflow model.  
 Do not treat React Flow state as the authoritative model.

---

## **11. State architecture**

Use a centralized app store.

### **11.1 Suggested store slices**

#### **Workflow slice**

* activeWorkflowId

* activeVersionId

* activeWorkflowVersion

* renderedGraph

* selectedNodeId

#### **Environment slice**

* currentEnvironment

* environmentBadgeState

* availableModes

#### **Template slice**

* templates

* selectedTemplateId

* templateGalleryOpen

#### **Chat slice**

* messages

* pendingCommand

* lastCommandResult

#### **Activity slice**

* items

* filters

#### **Validation slice**

* currentValidation

* lastValidationRunAt

#### **Version slice**

* versionHistory

* selectedCompareVersionId

* diffResult

#### **UI slice**

* activeRightPanelTab

* drawerOpen

* modalState

* toastState

### **11.2 Store update pattern**

Prefer action-based mutations even in Zustand for traceability.

---

## **12. Environment model**

Environment must be first-class in both data and UI.

### **12.1 Simulation**

* synthetic data source

* editable draft behavior

* live event simulation enabled

* intended for experimentation and demos

### **12.2 UAT**

* realistic mocked dataset

* promotion target for validation

* live event simulation can be calmer/more production-like

* distinct environment badge and warnings

### **12.3 Production**

* read-only view by default

* shows currently active production version

* no casual edit/save actions

* explicit promote and rollback only

---

## **13. Version lifecycle model**

Recommended lifecycle:

1. Template selected

2. Draft created

3. Draft edited

4. Draft validated

5. Draft promoted to UAT

6. UAT version reviewed

7. UAT version promoted to Production

8. Previous production retained as historical rollback candidate

### **13.1 Lifecycle constraints**

* production cannot be directly edited

* failed validation blocks promotion

* warning validation allows promotion with confirmation

* each promotion creates activity entries

---

## **14. Validation architecture**

Validation is static/model-level, not execution-level.

### **14.1 Validation checks for POC**

* no duplicate node IDs

* no duplicate edge IDs

* every edge source exists

* every edge target exists

* at least one terminal node exists

* no unreachable nodes from entry path

* no orphaned disconnected node

* conditional edge includes condition/label

* escalation edge includes label or rule

* applicable state nodes have `appView`

### **14.2 Validation triggers**

Run validation:

* when workflow is loaded

* after chat edits

* before save

* before promotion

* on explicit user request

---

## **15. Diff architecture**

Diff results should be structured rather than raw JSON text comparison.

### **15.1 Diff categories**

* nodes added

* nodes removed

* nodes updated

* edges added

* edges removed

* edges updated

* metadata changes

* environment/status changes

### **15.2 Diff outputs**

Support:

* structured summary

* side-by-side JSON view

* human-readable change list

---

## **16. Live update simulation architecture**

### **16.1 Event sources**

The mock event service should produce:

* metric delta events

* case routing events

* escalation trigger events

* backlog spike events

* SLA breach/recovery events

### **16.2 Event handling flow**

1. event emitted

2. store updated

3. node metric overlay refreshed

4. activity item appended

5. visual emphasis triggered

### **16.3 Event control**

Expose controls for:

* play/pause stream

* event speed

* scenario selection

* reset state

---

## **17. Template architecture**

The POC should include at least 3 built-in templates.

### **17.1 Required templates**

* Standard Audit Flow

* High-Risk Escalation Flow

* Evidence Collection & Rework Flow

### **17.2 Template metadata**

Each template should include:

* ID

* name

* short description

* complexity level

* tags

* starter prompts

* embedded workflow definition

### **17.3 Template creation flow**

When a user selects a template:

* create new workflow draft

* assign new workflow/version IDs

* set `derivedFrom`

* persist to in-memory version repository

* open editor in draft mode

---

## **18. Detailed UI architecture**

### **18.1 Left rail**

Contains:

* template picker access

* workflow selector

* environment switcher

* scenario selector

* legend

* validation status

* publish actions

### **18.2 Center canvas**

Contains:

* workflow graph

* zoom/pan

* fit-to-screen

* custom nodes

* animated edges

### **18.3 Right rail**

Tabbed panel with:

* Chat

* Details

* JSON

* Activity

* Versions / Diff

* Validation

---

## **19. Suggested component boundaries**

### **Workflow components**

* `WorkflowCanvas`

* `WorkflowNodeCard`

* `DecisionNode`

* `EscalationNode`

* `TerminalNode`

* `WorkflowEdgePath`

* `NodeMetrics`

* `CanvasLegend`

### **Template components**

* `TemplateGallery`

* `TemplateCard`

* `TemplatePreview`

### **Chat components**

* `ChatPanel`

* `ChatMessageList`

* `ChatComposer`

* `ChangeSummaryCard`

### **Details components**

* `NodeDetailDrawer`

* `NodeKPIHeader`

* `CaseSnapshotList`

### **Versioning components**

* `VersionHistoryPanel`

* `VersionComparePanel`

* `DiffSummary`

### **Promotion and validation components**

* `ValidationPanel`

* `PromotionModal`

* `EnvironmentBadge`

### **Activity components**

* `ActivityFeed`

* `ActivityFeedItem`

---

## **20. Persistence strategy for the POC**

### **20.1 Recommended approach**

Use:

* static seed data at boot

* in-memory repositories during runtime

* optional serialization to `localStorage`

### **20.2 Why this approach works**

It preserves:

* realistic repository/service boundaries

* predictable demo behavior

* no external dependencies

### **20.3 Required behavior**

User changes should survive page reload if `localStorage` mode is enabled.

---

## **21. Example service interfaces**

interface TemplateRepository {  
 listTemplates(): Promise<TemplateDefinition[]>  
 getTemplate(templateId: string): Promise<TemplateDefinition | null>  
 saveTemplate(template: TemplateDefinition): Promise<void>  
}

interface VersionRepository {  
 listVersions(workflowId: string): Promise<WorkflowVersion[]>  
 getVersion(versionId: string): Promise<WorkflowVersion | null>  
 saveVersion(version: WorkflowVersion): Promise<void>  
 getActiveVersion(workflowId: string, environment: 'uat' | 'production'): Promise<WorkflowVersion | null>  
}

interface PromotionService {  
 promoteToUAT(versionId: string): Promise<WorkflowVersion>  
 promoteToProduction(versionId: string): Promise<WorkflowVersion>  
}

interface ValidationService {  
 validate(workflow: WorkflowDefinition): ValidationResult  
}  
---

## **22. Architecture decisions for Codex implementation**

Codex should implement the following decisions unless a strong reason emerges to change them:

1. Use React Flow as the workflow rendering base.

2. Keep canonical workflow state in domain models, not the graph library state.

3. Use Zustand for store organization.

4. Use in-memory repositories with optional `localStorage`.

5. Use mocked services for chat, live events, validation, and promotion.

6. Model environment and status explicitly.

7. Structure built-in templates as seed data, not hard-coded UI.

8. Keep versioning and diff behavior visible in the UI from the start.

---

## **23. Definition of architectural success**

The architecture is successful if:

* the workflow UI is clearly driven by structured models

* templates, versions, and environments are modeled explicitly

* mocked services can be swapped later for real APIs

* the canvas remains a projection of canonical state

* the promotion and validation flow is easy to extend

## 24. OpenAI API integration for structured workflow generation

The architecture should support an optional OpenAI-backed chat generation path for creating and modifying workflow JSON.

This integration should coexist with the existing mock interpreter path so the POC can run in either:

- mock mode
- OpenAI mode

### 24.1 Architectural goal

The OpenAI integration should not be tightly coupled to the chat UI.

Instead, the chat UI should call a workflow generation service interface, and the implementation behind that interface may be:

- `MockChatInterpreter`
- `OpenAIWorkflowGenerator`

### 24.2 Recommended service boundary

Suggested interface:

```ts
interface WorkflowGenerationService {
  generateNewWorkflow(input: {
    userPrompt: string
    templateHint?: string
    environment?: 'simulation' | 'uat' | 'production'
  }): Promise<WorkflowGenerationResult>

  updateWorkflow(input: {
    userPrompt: string
    currentWorkflow: WorkflowDefinition
    templateHint?: string
  }): Promise<WorkflowGenerationResult>
}
24.3 Recommended result model
type WorkflowGenerationResult = {
  summary: string
  mode: 'mock' | 'openai'
  outputType: 'full-workflow' | 'patch-operations'
  workflow?: WorkflowDefinition
  patchOperations?: WorkflowPatchOperation[]
  rawText?: string
  validation: ValidationResult
}
24.4 Preferred generation strategy

For this product, prefer one of these two strategies:

Strategy A — full workflow generation

The model returns a complete workflow JSON document conforming to the DetectX schema.

Use when:

creating a new workflow from scratch

large-scale restructuring is requested

Strategy B — structured patch generation

The model returns patch operations against the existing workflow.

Use when:

editing an existing workflow

applying localized changes such as renames, new edges, or new conditions

For maintainability and safety, patch generation is preferred for edits.

24.5 Prompt construction inputs

The OpenAI generation request should include:

system prompt

workflow schema guide

allowed node types

allowed edge types

required metadata fields

current workflow JSON for edit operations

user instruction

optional template hint

24.6 Validation and apply flow

Recommended flow:

user submits chat instruction

UI calls WorkflowGenerationService

service sends prompt to OpenAI API

model returns structured output

product validates output against schema and business checks

if valid, output is transformed into updated workflow state

activity and change summary are recorded

if invalid, user sees validation issues and no destructive apply occurs

24.7 Suggested implementation modules

Add:

openAIWorkflowGenerator.ts

promptBuilder.ts

workflowSchemaGuide.ts

workflowOutputParser.ts

24.8 Configuration model

The OpenAI implementation should be configurable via environment variables such as:

API key

model name

mode enabled/disabled

timeout

optional temperature

For the POC, generation settings should bias toward consistency and structure over creativity.

24.9 Output constraints

The model should be instructed to:

produce only supported node types

produce only supported edge types

preserve existing IDs where possible during edits

avoid deleting unrelated workflow sections unless explicitly requested

produce concise summaries alongside structured output if supported by the implementation

avoid explanatory prose in the structured payload

24.10 Failure handling

The OpenAI generation path must handle:

malformed output

incomplete output

timeout

unsupported structures

validation failure

On failure, the UI should show:

generation failed

or generation succeeded but validation failed

The system must not silently apply invalid model output.
