# DetectX Workflow Studio — Design Guide

## 1. Purpose

This document defines the visual, interaction, and experience design direction for the DetectX Workflow Studio POC.

The aim is to ensure the product does not collapse into a generic admin interface or a traditional BPMN diagramming tool. It must feel like a polished operational product: modern, data-rich, safe, and visually expressive.

This design guide is authoritative for:

- visual language
- workflow canvas behavior
- node and edge styling
- layout structure
- motion behavior
- panel interactions
- environment status treatment
- template, versioning, validation, and promotion UX

---

## 2. Experience vision

DetectX Workflow Studio should feel like:

- a living operational system
- a safe place to experiment with workflow changes
- a guided editor rather than an exposed technical engine
- a premium product rather than a diagramming utility
- an audit operations control surface rather than a static process map

The workflow should communicate both:

- **structure** — how work flows
- **state** — what is happening now

The user should be able to answer questions such as:

- Where is work accumulating?
- Which stage is under pressure?
- Which conditions are causing escalation?
- What changed in this version?
- Is this safe to publish?
- What would happen if I altered the flow?

---

## 3. Core design principles

### 3.1 BPMN-inspired structure, not BPMN aesthetics

The product may borrow structural concepts from BPMN such as:

- sequence flow
- decision points
- escalation routes
- return/rework loops
- terminal states

However, it must not visually resemble legacy workflow notation tools.

Avoid:

- harsh technical boxes
- overloaded connector labeling
- diagram-editor chrome
- monochrome process-map styling
- symbol-heavy syntax unfamiliar to operational users

Prefer:

- product-like cards
- clear semantic color use
- restrained but expressive motion
- human-readable labels
- surfaces, depth, and hierarchy

### 3.2 Operational clarity over decorative complexity

Visual richness is desirable, but only if clarity is preserved.

The user should be able to immediately read:

- node purpose
- node health
- workload intensity
- routing type
- active environment
- current edit/publish status

### 3.3 Safe-by-default UX

The user should feel protected from accidental production changes.

The UI should make it obvious when the user is:

- viewing a template
- editing a draft
- validating in UAT
- viewing Production
- promoting or rolling back

The shell should also make it obvious whether the user is:

- monitoring
- editing

### 3.4 Guided creation over blank-canvas intimidation

The experience should push users toward:

- selecting a template
- cloning an existing version
- making guided edits
- testing before publishing

Avoid presenting the system as a low-level empty graph editor.

### 3.5 Motion should explain, not decorate

Animation should help communicate:

- live updates
- changed workflow structure
- path activity
- node overload or recovery
- save/promote outcomes

Motion should not feel ornamental or game-like.

---

## 4. Visual language

## 4.1 Overall look and feel

The visual language should draw inspiration from modern product design and Material-style systems, while remaining brand-neutral enough for later refinement.

The interface should feel:

- layered
- tactile
- calm but responsive
- premium
- controlled

Recommended visual qualities:

- rounded corners
- surface elevation
- subtle gradients where useful
- restrained shadow use
- strong spacing
- crisp typography
- semantic color accents
- clean iconography

### 4.2 Avoid

Do not design the UI to look like:

- Visio
- Lucidchart
- BPMN modeling suites
- low-fidelity dashboard wireframes
- generic enterprise grid systems with no visual personality

---

## 5. Layout guidance

## 5.1 Primary desktop layout

Use a monitoring-first desktop layout with an adaptive shell.

Default composition:

- compact global header
- center canvas
- right-side detail panel

Editing composition:

- compact global header
- left authoring rail
- center canvas
- right tabbed authoring rail

### Left rail
Purpose:
- environment awareness
- template/workflow selection
- scenario controls
- validation status
- publish entry points

This rail should only appear in edit mode.

Typical contents:
- current workflow selector
- template gallery button
- environment switcher
- simulation controls
- legend
- validation summary
- publish/promote actions

### Center canvas
Purpose:
- main workflow visualization
- operational focal point

Typical contents:
- workflow graph
- zoom/pan controls
- fit-to-screen action
- optional mini-map
- background surface or subtle grid

### Right rail
Purpose:
- context and actions related to selected object or current editing task

Tabbed sections:
- Chat
- Details
- JSON
- Activity
- Versions / Diff
- Validation

In view mode, this should collapse to details-only.

### 5.2 Global header

The product title should live in the shell header rather than inside a status card.

The header should contain:

- product identity
- environment switcher
- `View | Edit` mode toggle

Avoid duplicative summary cards that repeat information already available elsewhere in the shell.

## 5.3 Layout tone

The center should dominate visually. The side rails should support, not compete.

The workflow canvas is the primary product object and should feel spacious.

---

## 6. Workflow canvas design

## 6.1 Canvas behavior

The workflow canvas should support:

- pan
- zoom
- fit-to-view
- node selection
- hover emphasis
- clear connector readability
- smooth redraw after changes

The canvas should feel like a product surface, not an infinite graph editor.

## 6.2 Background treatment

Use a subtle background treatment. Options:

- very faint dot grid
- ultra-low-contrast grid
- layered surface tint

Avoid loud engineering-style graph paper backgrounds.

## 6.3 Focus behavior

When a node is selected:

- the node should clearly elevate
- non-relevant elements may soften slightly
- the detail drawer should open or update
- connected paths may become more emphasized

## 6.4 Implemented canvas interaction addendum

The current POC canvas additionally supports:

- dragging individual nodes while preserving edge attachment
- resetting node positions back to the canonical layout
- a circular closure gateway node for the final process-only outcome decision

Dragging and reset controls should only be available in edit mode. In view mode the canvas should remain read-only.

The closure gateway is intentionally metric-free and should be treated as structural process logic rather than an operational work queue.

The three terminal outcomes at the end of the current templates should use semantic coloring:

- `Close-Approve` uses success semantics
- `Close-Return with Warning` uses warning semantics
- `Close-Return` uses error/critical semantics

These terminal outcome nodes should also behave as throughput indicators rather than empty endpoints:

- on the canvas they display today processed count and today processed value
- in the details panel they display today, this week, and this month counts and values
- the three outcome cards should be visually normalized to a common width so they read as a deliberate set

The details panel should stay concise:

- title uses `Details`
- node subtitle appears directly below the node label
- generic workbench-mapping filler panels should be removed
- flow context should be shown as `From` and `To` using neighboring node labels

---

## 7. Node design

## 7.1 Node philosophy

Nodes are the most important visual object in the workflow.

Each node should feel like a compact operational card, not a labeled diagram box.

Nodes must combine:

- identity
- state
- metrics
- interactivity

## 7.2 Node anatomy

A standard node should include:

1. **Header area**
   - icon
   - title
   - optional subtitle
   - status indicator

2. **Metrics area**
   - 2 to 5 key metrics
   - compact but readable
   - visually grouped

3. **Footer/meta area**
   - badges
   - queue/health labels
   - click hint or app-link affordance if needed

## 7.3 Metric treatment

Metrics should be readable at a glance.

Preferred patterns:
- bold metric values
- smaller labels
- compact tile or row layout
- smooth number transitions on update

Example metrics:
- Open Cases
- Total Value
- High Risk
- Overdue
- Avg Age
- SLA Breach

Format values intelligently:
- currency abbreviated where appropriate
- counts large enough to notice quickly
- avoid excessive decimals

## 7.4 Node states

Nodes should visually communicate operational status.

Recommended states:

### Normal
- neutral surface
- subtle accent
- no urgency cues

### Warning
- amber/orange accent
- elevated contrast for the warning badge
- optional soft pulse if newly entered

### Critical
- stronger alert color
- more prominent badge or border treatment
- optional short pulse on state change

### Blocked
- muted but clear blocked indicator
- possible icon/badge for waiting dependency

### Success / complete
- positive color semantics
- calmer visual tone
- lower urgency emphasis

## 7.5 Node interaction states

Support:
- default
- hover
- selected
- active/live update
- disabled/read-only context

### Hover
- slight lift
- slightly stronger shadow
- subtle border/accent brightening

### Selected
- more obvious elevation
- stronger outline/accent
- related connectors emphasized

### Live update
- brief highlight flash or glow on metric change
- never use aggressive blinking

## 7.6 Node sizing

Nodes should be large enough to show meaningful metrics without crowding.

Recommended relative sizing:
- standard state nodes: medium card
- decision nodes: smaller but still readable
- escalation nodes: slightly more emphasized
- terminal nodes: compact but visually clear

Do not shrink nodes to traditional BPMN icon-size.

---

## 8. Node type styling

## 8.1 State node
Most common node type.

Style:
- rounded card
- strong title
- metric-rich content
- medium elevation

## 8.2 Decision node
Represents branching logic.

Style:
- distinct silhouette or inset geometry
- may still use card language instead of strict diamond notation
- should read as “decision” without reverting to dry BPMN style

Possible treatments:
- diamond-inside-card motif
- angled corner treatment
- decision badge/chip

## 8.3 Escalation node
Represents higher-risk routing.

Style:
- stronger urgency semantics
- distinct iconography
- emphasized accent band or badge

## 8.4 Return/rework node
Represents return paths and iterative processing.

Style:
- clearly differentiated from ordinary processing
- use supporting iconography and label
- may use a softer but distinct looping/retry visual language

## 8.5 Terminal node
Represents completion or closure.

Style:
- clearer success/closure semantics
- simplified metrics
- calm stable appearance

---

## 9. Edge and path design

## 9.1 Edge philosophy

Edges should communicate the type and meaning of a route, not just connectivity.

Users should be able to visually distinguish:

- normal flow
- condition-based flow
- escalation path
- return/rework path

## 9.2 Edge styling rules

### Normal flow
- clean primary connector
- moderate thickness
- directional arrowhead
- minimal visual drama

### Conditional flow
- visually distinct from normal
- include concise label chip
- can use dashed or subtly differentiated path treatment

### Escalation path
- stronger semantic emphasis
- more urgent treatment
- path label should be clearly visible
- animation can be slightly more active when triggered

### Return/rework path
- distinct from escalation and normal
- may use loop-like curvature
- should read as “go back / re-enter” intuitively

## 9.3 Connector labels

Labels should be:

- concise
- chip-like where possible
- readable without clutter
- visible on important non-default routes

Examples:
- `value > 50k`
- `high risk`
- `failed review`
- `evidence missing`

Avoid dumping long condition text directly on the canvas.

## 9.4 Path animation

Animation should be subtle and event-driven.

Use for:
- current movement of cases
- newly activated escalations
- path emphasis after user edits

Do not animate every edge continuously at equal intensity.

---

## 10. Color semantics

## 10.1 Philosophy

Color should be semantic and restrained.

The base UI should remain calm enough that operational alerts stand out.

## 10.2 Recommended semantic categories

### Neutral / default
Used for ordinary states and surfaces.

### Active / processing
Used to indicate operational flow and current processing emphasis.

### Warning
Used for rising backlog, overdue work, SLA pressure.

### Critical / escalation
Used for severe overload, high-risk routing, or urgent intervention.

### Success / closed
Used for completed or healthy states.

### Read-only / production-safe view
Use subtle tones and badges to communicate stability and protection.

## 10.3 Usage rules

- do not make all nodes brightly colored
- reserve strong saturation for states needing attention
- maintain sufficient contrast for labels and metric text
- use color together with icons/badges, not as the only signal

---

## 11. Typography and iconography

## 11.1 Typography principles

Typography should support high-speed scanning.

Use clear hierarchy:
- workflow title visible but not oversized
- node titles strong and legible
- metric values bold
- labels compact and secondary
- helper text unobtrusive

Avoid overly condensed dashboard typography.

## 11.2 Iconography

Use clean, consistent iconography for:
- node meaning
- state
- environment
- validation
- promotion
- template metadata

Icons should support recognition, not become the primary information carrier.

---

## 12. Motion and animation guide

## 12.1 Motion goals

Motion should communicate:

- system liveliness
- metric changes
- route activation
- structural edits
- mode transitions
- success/failure of actions

## 12.2 Motion style

The preferred motion style is:

- smooth
- short
- purposeful
- non-bouncy unless very subtle
- low-latency feeling

## 12.3 Recommended motion patterns

### Metric updates
- quick count transition
- tiny surface highlight
- optional delta indicator

### Node state change
- brief accent pulse
- badge update
- short shadow/elevation shift

### Workflow edit applied
- new node fades/slides into place
- connector redraw animates
- changed node briefly highlights

### Drawer and panel transitions
- slide or fade with good easing
- keep UI feeling lightweight

### Promotion success
- modal closes into state update
- environment badge updates
- activity item appears
- subtle success acknowledgment

## 12.4 Motion to avoid

Avoid:
- repeated pulsing across many nodes
- constant spinner-heavy UI
- exaggerated spring motion
- blinking alerts
- animation that obscures data readability

---

## 13. Template Gallery UX

## 13.1 Purpose

The template gallery is the user’s preferred starting point.

It should reduce blank-canvas anxiety and guide users toward best-practice workflow structures.

## 13.2 Template gallery layout

Each template card should show:

- template name
- short description
- intended use
- complexity indicator
- key features/tags
- miniature workflow preview

## 13.3 Required built-in templates

The POC should include at least:

### Standard Audit Flow
A balanced general-purpose template.

### High-Risk Escalation Flow
A template showing conditional escalation for high-value/high-risk cases.

### Evidence Collection & Rework Flow
A template showing evidence waiting states and return loops.

## 13.4 Template interactions

User should be able to:
- preview template
- create draft from template
- clone and customize
- save edited workflow back as a user template

The “create from template” action should feel primary.

---

## 14. Chat editing UX

## 14.1 Purpose

The chat panel should make workflow editing feel accessible and conversational.

It should not look like a consumer chatbot dropped into the product. It should look like a product-native workflow assistant.

## 14.2 Chat panel behavior

The panel should support:
- user instruction input
- system interpretation result
- change summary
- optional patch preview
- recent suggested prompts

## 14.3 Example suggested prompts

- Add an escalation step after Investigation for high-value cases
- Rename Backlog to Intake Queue
- Return failed reviews to Assigned
- Add a fast-track path for low-risk cases

## 14.4 Change confirmation behavior

For the POC, the edit can be auto-applied after interpretation.

The UI should then show:
- what changed
- where it changed
- whether validation status changed

## 14.5 Chat tone

The assistant responses in the UI should feel:
- concise
- operational
- specific
- non-conversationally fluffy

Example:
- “Added conditional edge from Investigation to Escalated Review for value > 50k.”
- “Renamed Backlog to Intake Queue.”
- “Validation warning: return path creates a re-entry loop without terminal guarantee.”

---

## 15. Detail drawer UX

## 15.1 Purpose

Clicking a workflow node should reveal the detailed work area associated with that node.

This should feel like launching a focused operational app or workbench.

## 15.2 Drawer contents

Include:
- node title and icon
- environment/status badge
- KPI summary
- snapshot of relevant case items
- recent events
- available actions
- optional “Open full workbench” button for demo credibility

## 15.3 Drawer behavior

- opens from the right
- updates when node selection changes
- should not fully obscure the workflow canvas
- should feel secondary to the canvas, but substantial

---

## 16. Activity feed UX

## 16.1 Purpose

The activity feed creates a sense of ongoing system operation and captures editing/promotion events.

## 16.2 Activity types

The feed should show:
- metric spikes
- case movements
- escalations
- chat edits
- saves
- promotions
- validation results

## 16.3 Feed design

Each item should show:
- concise title
- short description
- timestamp
- optional node or version reference
- icon/type marker

The feed should be scan-friendly, not verbose.

---

## 17. Versioning and diff UX

## 17.1 Purpose

Versioning should make the editing experience feel safe and controlled.

The user should never wonder:
- what changed
- where it changed
- whether they can go back

## 17.2 Version history panel

Each version entry should show:
- version number
- status
- environment
- change summary
- updated time
- author
- actions such as compare, restore, promote

## 17.3 Compare view

The compare experience should focus on meaningful workflow differences rather than raw JSON noise.

Show:
- nodes added/removed/updated
- edges added/removed/updated
- conditions changed
- validation changes
- environment changes if relevant

Prefer:
- summary-first
- detail-second

## 17.4 Rollback behavior

Rollback should feel deliberate but not scary.

The UI should clearly show:
- current active version
- target restore version
- impact of restore
- whether restore creates a new draft or replaces active environment state

---

## 18. Validation UX

## 18.1 Purpose

Validation should make users feel supported, not punished.

It should behave like a design-time safety system.

## 18.2 Validation presentation

Display validation in a dedicated tab and as lightweight ambient status elsewhere.

Validation status states:
- Passed
- Warning
- Failed

## 18.3 Validation messaging

Messages should be actionable and specific.

Good examples:
- “Node ‘Awaiting Evidence’ is unreachable from the entry path.”
- “Escalation edge from Triage to Senior Review is missing a routing condition.”
- “Workflow has no terminal node.”

Avoid:
- vague errors
- technical parser language
- noisy diagnostics unrelated to the visible model

---

## 19. Environment UX

## 19.1 Environments as first-class context

The user must always know which environment they are viewing or editing.

Environments:
- Simulation
- UAT
- Production

## 19.2 Environment switcher

The environment switcher should be clearly visible in the left rail and reflected elsewhere through badges/status labels.

## 19.3 Environment-specific behavior

### Simulation
Feels safe, experimental, and active. Live synthetic events are expected.

### UAT
Feels controlled and pre-production. The UI should suggest realism and caution.

### Production
Feels protected and stable. The UI should signal read-only safety and change control.

## 19.4 Environment badges

Use environment badges consistently across:
- page header
- version entries
- detail drawer
- promotion flow
- compare views

---

## 20. Save, draft, and template UX

## 20.1 Save philosophy

Saving should default toward safety.

The most natural actions should be:
- Save as new draft
- Save as template

Overwriting should feel secondary and only apply to an existing editable draft.

## 20.2 Save actions

The interface should support:
- Save as new draft
- Save as template
- Update current draft

Production should not show ordinary save actions.

## 20.3 Draft indicators

The current draft state should be visually obvious.

Show:
- draft badge
- unsaved changes indicator if appropriate
- relation to source template/version

---

## 21. Promotion flow UX

## 21.1 Purpose

Promotion should feel formal enough to signal importance, but lightweight enough for a modern product experience.

## 21.2 Promotion modal contents

Include:
- source version
- target environment
- change summary
- validation result
- warnings
- confirmation action

## 21.3 Required promotion paths

- Draft → UAT
- UAT → Production

## 21.4 Promotion guidance

If validation is failed:
- block action

If validation is warning:
- allow action with warning acknowledgment

If validation is passed:
- allow straightforward confirmation

---

## 22. Production view UX

## 22.1 Philosophy

Production should feel stable and protected.

It should be clearly viewable but not casually editable.

## 22.2 Production treatment

Use:
- read-only affordances
- protected environment badges
- limited action set
- clear current active version display

The user should understand that production changes require promotion.

---

## 23. Scenario controls UX

## 23.1 Purpose

Scenario mode helps demonstrate system behavior and makes the POC feel alive.

## 23.2 Suggested scenarios

- Normal Operations
- Backlog Surge
- High-Risk Spike
- Escalation Storm
- SLA Recovery

## 23.3 Scenario control placement

Place scenario selection in the left rail.

Allow:
- play/pause
- reset
- speed adjustment if helpful

---

## 24. Recommended screen states

The POC should explicitly support the following states.

### State 1 — Template gallery
User chooses a starting point.

### State 2 — Live workflow overview
User views active workflow metrics and routing.

### State 3 — Node detail open
User inspects a specific workflow stage.

### State 4 — Chat edit applied
User sees workflow change after instruction.

### State 5 — Save as draft/template
User persists a new safe version.

### State 6 — Version compare
User compares draft against UAT or Production.

### State 7 — UAT mode
User reviews behavior using more realistic mocked data.

### State 8 — Validation review
User sees warnings/errors before promotion.

### State 9 — Publish/promote modal
User promotes a version to UAT or Production.

### State 10 — Production view
User sees protected live configuration.

---

## 25. Accessibility and readability guidance

Even for a POC, preserve usability basics.

### 25.1 Contrast
Text and badges must remain readable against colored surfaces.

### 25.2 Redundancy
Do not rely on color alone to express critical meaning.

### 25.3 Density
Do not overfill nodes with too many metrics.

### 25.4 Motion sensitivity
Keep motion subtle and avoid persistent flashing or aggressive movement.

---

## 26. Design anti-patterns to avoid

Do not allow the implementation to drift into:

- a plain admin dashboard with boxes and tables
- a literal BPMN modeling clone
- a graph demo with no operational meaning
- a chatbot beside a weak canvas
- an over-animated futuristic interface that obscures data
- a template gallery that feels like filler instead of a real starting point
- an unsafe editing experience where production appears casually editable

---

## 27. Definition of design success

The design is successful if:

- the workflow feels alive and operational
- nodes are informative at a glance
- the canvas is visually richer than BPMN tooling without losing clarity
- templates make the product approachable
- draft/UAT/Production states feel safe and intelligible
- versioning and promotion make change feel controlled
- the product looks like a coherent premium application rather than a collection of components
