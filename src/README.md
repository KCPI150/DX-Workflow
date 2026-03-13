# Source Guide

This document explains the current `src/` layout for the DetectX Workflow Studio POC and the responsibility of each source file.

## Overview

The source tree is organized around a single-screen React application with:

- a monitoring-first app shell with explicit `View | Edit` modes
- a JSON-driven workflow canvas
- mock-first services for chat edits and live updates
- seed-backed templates and versions
- Zustand state with local persistence

The canonical model lives in the domain types and seed data. The canvas is rendered from that model rather than manually assembled UI state.

## Entry Points

### `main.tsx`

Bootstraps React, imports React Flow base styles, imports the app-level stylesheet, and mounts `App`.

### `vite-env.d.ts`

Provides Vite client types for `import.meta.env`.

## App Shell

### `app/App.tsx`

Top-level screen composition for the POC.

Responsibilities:

- reads state from `useAppStore`
- schedules simulated live updates
- composes the global header, conditional left rail, center canvas, and right rail
- switches between monitoring-first `View` mode and authoring-focused `Edit` mode
- wires canvas node selection, and gates dragging/reset-layout behind edit mode
- opens the template gallery

## Components

### `components/activity/ActivityFeed.tsx`

Renders the live activity list shown in the right rail.

### `components/chat/ChatPanel.tsx`

Provides the mock chat-edit surface, suggested prompts, and last-result summary.

### `components/details/DetailPanel.tsx`

Shows drill-down detail for the selected node.

Notes:

- metric-bearing nodes show operational metrics
- terminal outcome nodes show throughput metrics instead of empty-state messaging
- process-only nodes such as the circular closure gateway show structural context instead of fake metrics

### `components/environment/EnvironmentSwitcher.tsx`

Compact segmented control for `SIM`, `UAT`, and `PROD` used in the global shell header.

### `components/json/JsonPanel.tsx`

Renders the current workflow and version metadata as formatted JSON for trust/debug/demo use.

### `components/layout/StatusPill.tsx`

Shared semantic pill component for environment, validation, complexity, and status labels.

### `components/layout/SurfacePanel.tsx`

Shared panel wrapper for the left rail, center canvas shell, right rail, and modal surfaces.

### `components/templates/TemplateGallery.tsx`

Modal gallery used to preview built-in templates and create a new draft from a template.

### `components/validation/ValidationPanel.tsx`

Renders validation status and messages for the current workflow version.

### `components/versions/VersionsPanel.tsx`

Renders version lineage, compare actions, and restore-as-draft actions.

### `components/workflow/WorkflowCanvas.tsx`

Hosts the React Flow canvas.

Responsibilities:

- transforms the current workflow model into React Flow nodes/edges
- enables selection in all modes
- enables dragging and reset-layout only in edit mode
- shows controls, minimap, and background

### `components/workflow/WorkflowEdge.tsx`

Custom edge renderer for semantic path styling and label chips.

### `components/workflow/WorkflowNodeCard.tsx`

Custom node renderer.

Important behavior:

- metric nodes render as operational cards
- the final closure gateway can render as a circular process-only node via `node.config.shape === 'circle'`
- terminal outcome nodes with processed metrics render today count and today value
- terminal nodes without metrics render compact terminal messaging instead of zero-value metrics

## Domain

### `domain/models/workflow.ts`

Core type system and Zod schemas.

Defines:

- workflow model types
- template, version, activity, validation, and diff types
- patch operation types
- seed/runtime schema validation rules

This file is the central contract for the rest of the app.

### `domain/diff/diffService.ts`

Calculates structured version diffs between two workflow versions.

### `domain/services/workflowPatchService.ts`

Applies structured patch operations immutably to a workflow definition.

### `domain/services/workflowTransformer.ts`

Transforms a workflow definition into React Flow-compatible nodes and edges.

Important behavior:

- computes the default left-to-right layout when no manual `positionHint` exists
- respects persisted `positionHint` values from node dragging

### `domain/validators/validationService.ts`

Runs structural validation over workflows.

Current checks include:

- duplicate node and edge IDs
- missing node references in edges
- missing terminal nodes
- orphaned and unreachable nodes
- missing `appView` on applicable process nodes
- missing label/condition metadata for routing edges

## Mock Layer

### `mock/mockChatInterpreter.ts`

Implements the current working mock chat-edit behavior.

Supported patterns include:

- rename a node
- add an escalation path
- add a return path
- remove a stage

This is the active chat-edit implementation today.

### `mock/mockEventStream.ts`

Generates simulated metric updates and activity items for the selected environment/scenario.

It intentionally behaves differently by environment:

- `simulation` is more volatile
- `uat` is more controlled
- `production` is view-only in the POC

## Seed Data

### `seed/templates.ts`

Defines the baked-in templates.

Current conventions:

- three required templates are present
- each template ends with a circular closure gateway
- final outcomes are `Close-Approve`, `Close-Return`, and `Close-Return with Warning`
- close outcome nodes are seeded with today/week/month processed count and value metrics

### `seed/data.ts`

Builds the initial application snapshot.

Responsibilities:

- validates seed templates through Zod
- creates sample versions
- creates seed activity items
- selects the initial workflow/environment/tab state

## Store

### `store/appStore.ts`

Central Zustand store for UI and domain state.

Responsibilities:

- selected workflow, version, environment, scenario, and tab state
- workspace composition inputs consumed by the shell
- template gallery open/close state
- draft-first editing transitions
- chat patch execution
- promotion flow
- version comparison and restore-as-draft
- canvas node position persistence
- reset-layout behavior
- persisted local state via Zustand middleware

Important note:

The repository layer described in the architecture docs is not yet extracted into separate files. The store currently acts as the orchestration seam across seed data, services, and mocked persistence.

## Styles

### `styles/index.css`

Global stylesheet.

Responsibilities:

- design-token-like CSS variables for the current visual system
- body/background treatment
- shared surface styling
- React Flow control/minimap overrides
- reduced-motion fallback

## Utilities

### `utils/clone.ts`

Simple deep-clone helper used for immutable workflow manipulation.

### `utils/formatters.ts`

Shared UI formatting helpers for compact numbers, currency, and relative timestamps.

### `utils/ids.ts`

Shared ID and slug creation helpers used by mocks and draft/version creation.

## Common Change Paths

### Add a new template

1. Update `seed/templates.ts`
2. Ensure the model validates through `domain/models/workflow.ts`
3. Refresh the app to rebuild seed versions via `seed/data.ts`

### Add a new workflow edit command

1. Extend `mock/mockChatInterpreter.ts`
2. Reuse `domain/services/workflowPatchService.ts`
3. Verify the result still passes `domain/validators/validationService.ts`

### Change the default canvas layout

1. Update `domain/services/workflowTransformer.ts`
2. If needed, adjust special node rendering in `components/workflow/WorkflowNodeCard.tsx`
3. Use the reset-layout flow to verify the canonical layout behavior

### Add real OpenAI-backed generation

Start from the target design in `docs/06-LLM-integration.md`.

Current gap:

- no provider-backed generation service exists yet
- the working runtime path is still mock-only

## Development Commands

From the project root:

```bash
npm run dev
npm run build
```

## What Is Not In `src`

The following architectural seams are still conceptual rather than extracted:

- dedicated repository modules
- separate selectors/actions files for the store
- a live OpenAI workflow-generation service
- a separate promotion service module

Those gaps are intentional for the current UI/UX POC and are tracked in the docs as the next extraction steps rather than missing product scope.
