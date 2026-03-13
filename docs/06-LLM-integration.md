# DetectX Workflow Studio — LLM Integration Guide

## 1. Purpose

This document defines how the DetectX Workflow Studio POC should integrate with an LLM through the OpenAI API to support chat-based workflow creation and editing.

The purpose of this document is to make the AI-assisted portion of the product explicit, structured, and safe for implementation.

This document is implementation-oriented and is intended to guide Codex when building:

- OpenAI-backed chat generation
- structured workflow output
- prompt construction
- patch-based workflow editing
- validation and apply flow
- runtime mode switching between mock and live generation

This document complements:

- `01-prd.md` for product scope
- `02-architecture.md` for service boundaries and module structure
- `03-design-guide.md` for the UX behavior of chat editing
- `04-project-plan.md` for sequencing
- `05-sample-models.md` for canonical workflow samples and example payloads

### 1.1 Current implementation status

The current POC source tree only implements mock chat-edit behavior.

Specifically:

- `src/mock/mockChatInterpreter.ts` is the active edit path
- the UI exposes mock mode only as a working flow
- `VITE_ENABLE_OPENAI` currently acts as a product seam / placeholder rather than a fully wired provider integration

This document therefore remains the target design for the next implementation phase rather than a description of the already-completed runtime behavior.

---

## 2. Objective

The LLM integration should allow users to create and modify workflow definitions through natural-language chat while ensuring the result is returned as structured data rather than free-form prose.

The system should support the user in:

- creating a new workflow from a description
- modifying an existing workflow safely
- generating valid workflow JSON
- generating targeted patch operations for localized edits
- returning a concise summary of what was changed

The model must never be treated as the source of truth. The product remains responsible for:

- output validation
- schema conformity
- workflow safety checks
- controlled application of changes

---

## 3. Core principles

### 3.1 Structured output first

The model must return structured output that conforms to the DetectX workflow contract.

Free-form narrative output is not acceptable as the primary machine-consumable result.

### 3.2 Product-side validation is mandatory

Even when the model produces valid JSON, the product must validate the result before applying it.

### 3.3 Minimal change bias

When modifying an existing workflow, the model should make the smallest valid change set needed to satisfy the user’s request.

### 3.4 Preserve existing structure where possible

The model should preserve stable IDs, unaffected nodes, unaffected edges, and overall workflow shape unless the user explicitly requests broader restructuring.

### 3.5 Patch operations are preferred for edits

For editing an existing workflow, patch operations are safer and easier to validate than regenerating the full workflow.

### 3.6 Live generation must remain optional

The POC should support both:

- mock mode
- OpenAI-backed mode

The UI should work in either mode without redesign.

---

## 4. Supported generation modes

The integration should support two generation modes.

### 4.1 Full workflow generation

Use when:

- the user is creating a workflow from scratch
- the user wants a major redesign
- the user is starting from a natural-language description rather than editing an existing model

In this mode, the model returns a complete workflow object.

### 4.2 Patch operation generation

Use when:

- the user is editing an existing workflow
- the requested change is localized
- most of the workflow should remain unchanged

In this mode, the model returns patch operations that can be applied to the current workflow.

### 4.3 Preferred policy

The implementation should use this default decision rule:

- use **full workflow generation** for new workflow creation
- use **patch operation generation** for existing workflow edits

Patch generation should be the default for edit requests.

---

## 5. Runtime modes

The product should support two runtime generation modes.

### 5.1 Mock mode

Mock mode provides deterministic local behavior for demos, testing, and fallback.

Characteristics:

- no external API dependency
- stable responses
- predictable demo behavior
- useful for early implementation

### 5.2 OpenAI mode

OpenAI mode provides real model-backed workflow generation using the OpenAI API.

Characteristics:

- uses a configurable model and API credentials
- generates structured responses from prompts
- should remain behind a feature flag or configuration toggle in the POC

### 5.3 Mode switching requirement

The UI should call a single workflow generation service abstraction. The selected implementation behind that abstraction can be mock or OpenAI-backed.

The UI should not be tightly coupled to provider-specific logic.

---

## 6. Service boundary

The chat UI should not directly assemble provider payloads or parse provider responses.

Instead it should call a generation service.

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

Suggested result model:

type WorkflowGenerationResult = {
  summary: string
  mode: 'mock' | 'openai'
  outputType: 'full-workflow' | 'patch-operations'
  workflow?: WorkflowDefinition
  patchOperations?: WorkflowPatchOperation[]
  rawText?: string
  validation: ValidationResult
}
7. Recommended module structure

Add the following implementation modules:

workflowGenerationService.ts

mockWorkflowGenerator.ts

openAIWorkflowGenerator.ts

promptBuilder.ts

workflowSchemaGuide.ts

workflowOutputParser.ts

workflowPatchApplier.ts

workflowGenerationValidator.ts

7.1 Responsibilities
workflowGenerationService.ts

Exports the shared interface and mode selection logic.

mockWorkflowGenerator.ts

Implements deterministic local generation behavior.

openAIWorkflowGenerator.ts

Handles provider-specific request/response logic for OpenAI mode.

promptBuilder.ts

Assembles prompts from system prompt, schema guide, current workflow, user request, and response contract.

workflowSchemaGuide.ts

Stores canonical allowed node types, edge kinds, required fields, and generation guidance.

workflowOutputParser.ts

Parses structured model responses into internal result types.

workflowPatchApplier.ts

Applies patch operations immutably to the current workflow model.

workflowGenerationValidator.ts

Validates generated output before apply.

8. Canonical system prompt

Use the following as the base system prompt for workflow generation and editing.

You are a workflow design assistant for DetectX Workflow Studio.

Your task is to create or modify workflow definitions for audit operations.

You must produce output that conforms to the DetectX workflow structure exactly. Do not return prose outside the requested structured output.

Design goals:
- workflows are for audit operations
- workflows should be practical, readable, and operationally clear
- support states, decisions, escalations, returns/rework, and terminal states where appropriate
- use concise labels
- preserve existing structure unless the user explicitly requests broader changes
- do not invent unsupported node or edge types
- ensure all edge source and target references are valid
- include at least one terminal node
- include appView on applicable state and escalation nodes
- where a conditional or escalation path exists, provide a concise label or condition

Allowed node types:
- state
- decision
- escalation
- return
- terminal

Allowed edge kinds:
- normal
- conditional
- escalation
- return

When modifying an existing workflow:
- preserve node IDs and edge IDs where possible
- do not remove unrelated nodes or edges
- make the smallest valid change set that satisfies the user request

When asked for patch operations:
- return patch operations only
- each patch operation must be valid against the current workflow
- prefer targeted updates over full replacement

Return valid JSON only.
9. Workflow schema guide

The model must be constrained by an explicit workflow schema guide.

9.1 Required workflow fields

workflowId

name

nodes

edges

9.2 Supported node types

state

decision

escalation

return

terminal

9.3 Supported edge kinds

normal

conditional

escalation

return

9.4 Node guidance

State and escalation nodes should usually include:

id

type

label

optional subtitle

optional icon

appView where applicable

optional metrics

optional visualState

Decision and terminal nodes may be simpler.

9.5 Edge guidance

Edges should include:

id

source

target

kind

Conditional and escalation edges should also include:

label and/or

condition

10. Prompt construction rules

The prompt sent to the model should be composed from clearly separated parts.

10.1 For new workflow generation

Include:

canonical system prompt

workflow schema guide

optional template hint

user instruction

expected response format

10.2 For existing workflow updates

Include:

canonical system prompt

workflow schema guide

current workflow JSON

user instruction

instruction to preserve unrelated structure

expected response format

10.3 Template hint behavior

If a template hint is provided, it should guide the model toward the relevant workflow style, such as:

Standard Audit Flow

High-Risk Escalation Flow

Evidence Collection & Rework Flow

The template hint should influence style and structure, but not override direct user instructions.

10.4 Response format instructions

The model should always be told exactly which response shape to produce.

Examples:

Return JSON only with: summary, outputType, workflow

Return JSON only with: summary, outputType, patchOperations

10.5 Example prompt assembly for edit mode
SYSTEM PROMPT:
[canonical system prompt]

WORKFLOW SCHEMA GUIDE:
- workflow fields: workflowId, name, description, derivedFrom, nodes, edges
- allowed node types: state, decision, escalation, return, terminal
- allowed edge kinds: normal, conditional, escalation, return
- appView required on state and escalation nodes where applicable
- at least one terminal node is required

CURRENT WORKFLOW JSON:
[insert current workflow JSON here]

USER REQUEST:
Add an escalation path from Investigation to Escalated Review when the case value exceeds 50000, and keep the existing flow unchanged otherwise.

RESPONSE FORMAT:
Return JSON only with:
- summary
- outputType
- patchOperations
11. Output contracts

The implementation should support two structured output contracts.

11.1 Full workflow contract

Use when creating a new workflow or performing large restructuring.

Expected structure:

{
  "summary": "Created a standard audit workflow with triage, investigation, evidence collection, escalation, and closure.",
  "outputType": "full-workflow",
  "workflow": {
    "workflowId": "audit-case-flow",
    "name": "Audit Case Flow",
    "description": "Workflow for audit intake, triage, investigation, and resolution.",
    "derivedFrom": "standard-audit-template-v1",
    "nodes": [
      {
        "id": "backlog",
        "type": "state",
        "label": "Backlog",
        "subtitle": "Incoming cases",
        "icon": "inbox",
        "appView": "backlogWorkbench",
        "metrics": {
          "openCases": 120,
          "totalValue": 2450000,
          "highRisk": 14,
          "overdue": 7
        },
        "visualState": "warning"
      },
      {
        "id": "triage",
        "type": "state",
        "label": "Triage",
        "subtitle": "Initial assessment",
        "icon": "rule",
        "appView": "triageWorkbench",
        "metrics": {
          "openCases": 34,
          "totalValue": 880000,
          "highRisk": 5,
          "overdue": 2
        },
        "visualState": "normal"
      },
      {
        "id": "riskDecision",
        "type": "decision",
        "label": "Risk Check"
      },
      {
        "id": "escalatedReview",
        "type": "escalation",
        "label": "Escalated Review",
        "subtitle": "Senior handling",
        "icon": "priority_high",
        "appView": "escalationDesk",
        "metrics": {
          "openCases": 8,
          "totalValue": 640000,
          "highRisk": 8,
          "overdue": 2
        },
        "visualState": "critical"
      },
      {
        "id": "closed",
        "type": "terminal",
        "label": "Closed",
        "subtitle": "Completed"
      }
    ],
    "edges": [
      {
        "id": "e1",
        "source": "backlog",
        "target": "triage",
        "kind": "normal"
      },
      {
        "id": "e2",
        "source": "triage",
        "target": "riskDecision",
        "kind": "normal"
      },
      {
        "id": "e3",
        "source": "riskDecision",
        "target": "escalatedReview",
        "kind": "escalation",
        "label": "high risk or value > 50k",
        "condition": "highRisk = true OR totalValue > 50000"
      },
      {
        "id": "e4",
        "source": "riskDecision",
        "target": "closed",
        "kind": "normal",
        "label": "complete"
      }
    ]
  }
}
11.2 Patch operation contract

Use when editing an existing workflow.

Expected structure:

{
  "summary": "Added a return path from Review to Assigned for failed reviews.",
  "outputType": "patch-operations",
  "patchOperations": [
    {
      "op": "add-edge",
      "edge": {
        "id": "e_return_review_assigned",
        "source": "review",
        "target": "assigned",
        "kind": "return",
        "label": "failed review"
      }
    }
  ]
}
12. Patch operation policy

For workflow edits, patch operations are preferred because they are:

smaller

easier to validate

easier to diff

easier to explain to the user

less likely to unintentionally destroy unrelated workflow structure

12.1 Supported patch operations

Recommended supported operations:

add-node

update-node

remove-node

add-edge

update-edge

remove-edge

rename-workflow

12.2 Patch safety requirements

Patch operations should:

reference existing nodes or edges correctly

avoid duplicate IDs

avoid deleting unrelated structure

preserve workflow validity after apply

12.3 Example edit instruction
Add an escalation path from Investigation to Escalated Review when the case value exceeds 50000, and keep the existing flow unchanged otherwise.
12.4 Example patch result
{
  "summary": "Added conditional escalation from Investigation to Escalated Review for cases over 50000.",
  "outputType": "patch-operations",
  "patchOperations": [
    {
      "op": "add-node",
      "node": {
        "id": "escalatedReview",
        "type": "escalation",
        "label": "Escalated Review",
        "subtitle": "Senior handling",
        "icon": "priority_high",
        "appView": "escalationDesk",
        "metrics": {
          "openCases": 0,
          "totalValue": 0,
          "highRisk": 0,
          "overdue": 0,
          "avgAgeDays": 0,
          "slaBreached": 0
        },
        "visualState": "critical"
      }
    },
    {
      "op": "add-edge",
      "edge": {
        "id": "e_investigation_escalated_review",
        "source": "investigation",
        "target": "escalatedReview",
        "kind": "escalation",
        "label": "value > 50k",
        "condition": "totalValue > 50000",
        "animated": true
      }
    }
  ]
}
13. Validation pipeline

All model output must pass product-side validation before apply.

13.1 Recommended validation flow

user submits chat instruction

generation service constructs prompt

provider returns structured output

parser extracts typed result

schema validation runs

workflow semantic validation runs

if valid, apply result

update canvas, activity feed, and summary

if invalid, block apply and show failure

13.2 Minimum validation checks

The validation layer should include:

JSON parse success

required fields present

supported node types only

supported edge kinds only

unique node IDs

unique edge IDs

all edge references valid

at least one terminal node present for complete workflows

escalation and conditional paths include label or condition

applicable state and escalation nodes include appView

no orphaned nodes

no unreachable nodes unless intentionally allowed and surfaced

13.3 Additional safety checks

Where practical, also check:

no accidental deletion of large unrelated sections during small edit requests

stable IDs preserved where possible

patch operations are internally consistent

no duplicate routes introduced unintentionally

14. Apply behavior

The product must never silently apply invalid output.

14.1 Valid output

If generation output is valid:

apply workflow or patch operations

refresh rendered graph

show concise success summary

append activity event

refresh validation state

14.2 Invalid output

If generation output is invalid:

do not apply changes

show generation or validation failure

preserve current workflow state

optionally allow retry

14.3 Ambiguous output

If the result is structurally valid but clearly too destructive or inconsistent with the user request:

treat as validation failure or guarded rejection

do not auto-apply

15. Failure handling

The OpenAI-backed flow must fail safely.

15.1 Failure categories

Handle at least:

request timeout

provider/network failure

malformed JSON

incomplete response

unsupported structure

invalid references

empty output

parse success but validation failure

15.2 UI states to distinguish

The UI should distinguish between:

generation failed

response could not be parsed

response parsed but validation failed

response applied successfully

15.3 Logging and debugging

For the POC, keep optional developer diagnostics available in debug mode, such as:

raw model response

parsed result

validation messages

applied patch preview

These should not dominate the normal end-user experience.

16. Configuration guidance

OpenAI-backed generation should be controlled by configuration.

Suggested configuration items:

API key

model name

generation enabled/disabled

timeout

temperature

maximum retries

default response mode

provider base URL if needed

16.1 Recommended defaults for the POC

Bias settings toward consistency and structure rather than creativity.

Recommended behavior:

low temperature

strict response format instruction

deterministic fallback to mock mode when live mode is unavailable

17. Security and operational considerations

For the POC, the focus is structured generation, but some operational safeguards should still be modeled.

17.1 Secrets handling

API keys must be handled through environment configuration and not hard-coded into the codebase.

17.2 Request boundaries

Only the necessary workflow context should be sent to the model.

17.3 Validation before persistence

Generated output must be validated before it is saved as a draft, template, UAT version, or production candidate.

17.4 Production safety

Generated output must not be allowed to modify production directly without the existing draft/UAT/promotion flow.

18. UX guidance for chat-backed editing

The chat UX should make the AI-assisted behavior feel controlled rather than magical.

18.1 User-visible states

The user should be able to see:

request submitted

structured change generated

validation passed or failed

change applied or blocked

18.2 Summary style

Summaries should be concise and operational.

Examples:

“Added escalation path from Investigation to Escalated Review.”

“Renamed Backlog to Intake Queue.”

“Validation failed: missing terminal node after restructure.”

18.3 Avoid

Do not expose:

verbose provider chatter

speculative explanation as the main result

hidden destructive apply behavior

19. Feature flag and rollout guidance

For the POC, implement the OpenAI-backed path behind a feature flag or explicit configuration toggle.

19.1 Recommended rollout order

implement mock chat flow

implement structured patch apply flow

implement validation pipeline

add OpenAI-backed service

add prompt builder and parser

add failure handling and UI states

enable live mode selectively for demos/testing

19.2 Fallback policy

If OpenAI mode is unavailable or fails, the product should either:

surface a clear failure, or

fall back to mock mode if explicitly configured to do so

Do not silently switch behavior without the product making that visible.

20. Example implementation checklist

The LLM integration workstream is complete when:

a shared WorkflowGenerationService exists

mock mode works end to end

OpenAI mode can be enabled through configuration

prompts are assembled through a dedicated builder

the model returns structured output only

patch operations can be parsed and applied

full workflow generation can be parsed and applied

validation blocks invalid output

activity and summaries update correctly

failures are surfaced safely in the UI

21. Definition of success

This integration is successful if:

the chat UI can operate in mock mode and OpenAI mode

the model returns structured output rather than narrative prose

generated output conforms to the DetectX workflow contract

edits are applied through a controlled validation pipeline

invalid outputs are safely blocked

the feature feels assistive, safe, and productized rather than experimental
