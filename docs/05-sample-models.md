# DetectX Workflow Studio — Sample Models

## 1. Purpose

This document provides canonical sample models for the DetectX Workflow Studio POC.

Its purpose is to give Codex concrete, implementation-ready examples for:

- built-in workflow templates
- workflow JSON structure
- version metadata
- validation output
- activity feed events
- chat-driven patch operations
- environment promotion states
- OpenAI-backed structured workflow generation

This file is not the source of truth for requirements or architecture. It is the concrete reference pack for sample data, model examples, prompt contracts, and structured payloads.

---

## 2. Canonical model conventions

The examples in this document use the following conventions:

- workflow definitions are JSON-first
- IDs are stable and human-readable
- node labels are concise and operational
- state and escalation nodes include `appView` where applicable
- conditional and escalation edges include a concise label and, where useful, a condition
- at least one terminal node exists in every complete workflow
- visual and metric examples are representative, not exhaustive

### 2.1 Current POC closure convention

The active source implementation now standardizes the baked-in templates around a shared closure pattern:

- a circular process-only closure gateway node appears before the final outcomes
- the gateway routes to three terminal states:
  - `Close-Approve`
  - `Close-Return`
  - `Close-Return with Warning`
- the three terminal states now carry throughput metrics rather than acting as empty endpoints:
  - `processedTodayCount`
  - `processedTodayValue`
  - `processedWeekCount`
  - `processedWeekValue`
  - `processedMonthCount`
  - `processedMonthValue`

Some older sample payloads later in this document still show a generic `Closed` terminal. When implementing against the current source tree, normalize those examples to the three-outcome closure model above.

---

## 3. Canonical workflow shape

The canonical workflow object used across samples is:

```json
{
  "workflowId": "string",
  "name": "string",
  "description": "string",
  "derivedFrom": "string",
  "nodes": [],
  "edges": [],
  "layout": {},
  "metadata": {}
}
3.1 Canonical node shape
{
  "id": "string",
  "type": "state | decision | escalation | return | terminal",
  "label": "string",
  "subtitle": "string",
  "icon": "string",
  "appView": "string",
  "metrics": {
    "openCases": 0,
    "totalValue": 0,
    "highRisk": 0,
    "overdue": 0,
    "avgAgeDays": 0,
    "slaBreached": 0,
    "processedTodayCount": 0,
    "processedTodayValue": 0,
    "processedWeekCount": 0,
    "processedWeekValue": 0,
    "processedMonthCount": 0,
    "processedMonthValue": 0
  },
  "visualState": "normal | warning | critical | blocked | success",
  "tags": []
}
3.2 Canonical edge shape
{
  "id": "string",
  "source": "string",
  "target": "string",
  "kind": "normal | conditional | escalation | return",
  "label": "string",
  "condition": "string",
  "animated": false
}
3.3 Canonical version metadata shape
{
  "versionId": "string",
  "workflowId": "string",
  "name": "string",
  "versionNumber": 1,
  "parentVersionId": "string",
  "environment": "simulation | uat | production",
  "status": "template | draft | uat | production | archived",
  "changeSummary": "string",
  "createdBy": "string",
  "createdAt": "2026-03-12T10:00:00Z",
  "updatedAt": "2026-03-12T10:00:00Z",
  "validation": {
    "status": "passed | warning | failed",
    "messages": []
  }
}
4. Built-in template 1 — Standard Audit Flow
4.1 Template metadata
{
  "templateId": "standard-audit-template-v1",
  "name": "Standard Audit Flow",
  "description": "General-purpose audit workflow covering intake, triage, investigation, review, and closure.",
  "category": "system",
  "tags": ["standard", "triage", "investigation", "review"],
  "complexity": "moderate",
  "recommendedFor": ["general audit operations", "standard review workflows"],
  "starterPrompts": [
    "Rename Backlog to Intake Queue",
    "Add an escalation path for high-value cases",
    "Add a return path from Review to Investigation"
  ]
}
4.2 Template workflow
{
  "workflowId": "standard-audit-flow",
  "name": "Standard Audit Flow",
  "description": "General-purpose audit intake and case handling workflow.",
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
        "openCases": 124,
        "totalValue": 2450000,
        "highRisk": 16,
        "overdue": 9,
        "avgAgeDays": 14,
        "slaBreached": 4
      },
      "visualState": "warning",
      "tags": ["entry"]
    },
    {
      "id": "triage",
      "type": "state",
      "label": "Triage",
      "subtitle": "Initial assessment",
      "icon": "rule",
      "appView": "triageWorkbench",
      "metrics": {
        "openCases": 42,
        "totalValue": 980000,
        "highRisk": 6,
        "overdue": 2,
        "avgAgeDays": 7,
        "slaBreached": 1
      },
      "visualState": "normal"
    },
    {
      "id": "assigned",
      "type": "state",
      "label": "Assigned",
      "subtitle": "Case ownership",
      "icon": "assignment_ind",
      "appView": "assignedWorkbench",
      "metrics": {
        "openCases": 31,
        "totalValue": 870000,
        "highRisk": 5,
        "overdue": 3,
        "avgAgeDays": 6,
        "slaBreached": 1
      },
      "visualState": "normal"
    },
    {
      "id": "investigation",
      "type": "state",
      "label": "Investigation",
      "subtitle": "Case review",
      "icon": "search",
      "appView": "investigationWorkbench",
      "metrics": {
        "openCases": 18,
        "totalValue": 690000,
        "highRisk": 4,
        "overdue": 2,
        "avgAgeDays": 11,
        "slaBreached": 1
      },
      "visualState": "normal"
    },
    {
      "id": "review",
      "type": "state",
      "label": "Review",
      "subtitle": "Decision and sign-off",
      "icon": "fact_check",
      "appView": "reviewWorkbench",
      "metrics": {
        "openCases": 10,
        "totalValue": 310000,
        "highRisk": 2,
        "overdue": 1,
        "avgAgeDays": 5,
        "slaBreached": 0
      },
      "visualState": "normal"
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
      "target": "assigned",
      "kind": "normal"
    },
    {
      "id": "e3",
      "source": "assigned",
      "target": "investigation",
      "kind": "normal"
    },
    {
      "id": "e4",
      "source": "investigation",
      "target": "review",
      "kind": "normal"
    },
    {
      "id": "e5",
      "source": "review",
      "target": "closed",
      "kind": "normal",
      "label": "approved"
    }
  ],
  "layout": {
    "direction": "LR"
  },
  "metadata": {
    "entryNodeId": "backlog",
    "templateClass": "standard"
  }
}
5. Built-in template 2 — High-Risk Escalation Flow
5.1 Template metadata
{
  "templateId": "high-risk-escalation-template-v1",
  "name": "High-Risk Escalation Flow",
  "description": "Audit workflow with explicit condition-based escalation to senior review for high-value or high-risk cases.",
  "category": "system",
  "tags": ["high-risk", "escalation", "senior-review"],
  "complexity": "advanced",
  "recommendedFor": ["regulated workflows", "financial risk review", "priority handling"],
  "starterPrompts": [
    "Lower the escalation threshold to 25000",
    "Add a fast-track path for low-risk cases",
    "Add a return path from Escalated Review back to Investigation"
  ]
}
5.2 Template workflow
{
  "workflowId": "high-risk-escalation-flow",
  "name": "High-Risk Escalation Flow",
  "description": "Audit flow with conditional routing to escalated review.",
  "derivedFrom": "high-risk-escalation-template-v1",
  "nodes": [
    {
      "id": "backlog",
      "type": "state",
      "label": "Backlog",
      "subtitle": "Incoming cases",
      "icon": "inbox",
      "appView": "backlogWorkbench",
      "metrics": {
        "openCases": 88,
        "totalValue": 3120000,
        "highRisk": 21,
        "overdue": 6,
        "avgAgeDays": 10,
        "slaBreached": 2
      },
      "visualState": "warning"
    },
    {
      "id": "triage",
      "type": "state",
      "label": "Triage",
      "subtitle": "Initial scoring",
      "icon": "rule",
      "appView": "triageWorkbench",
      "metrics": {
        "openCases": 27,
        "totalValue": 1080000,
        "highRisk": 9,
        "overdue": 2,
        "avgAgeDays": 6,
        "slaBreached": 1
      },
      "visualState": "normal"
    },
    {
      "id": "riskDecision",
      "type": "decision",
      "label": "Risk / Value Check"
    },
    {
      "id": "investigation",
      "type": "state",
      "label": "Investigation",
      "subtitle": "Standard handling",
      "icon": "search",
      "appView": "investigationWorkbench",
      "metrics": {
        "openCases": 19,
        "totalValue": 640000,
        "highRisk": 3,
        "overdue": 2,
        "avgAgeDays": 9,
        "slaBreached": 1
      },
      "visualState": "normal"
    },
    {
      "id": "escalatedReview",
      "type": "escalation",
      "label": "Escalated Review",
      "subtitle": "Senior handling",
      "icon": "priority_high",
      "appView": "escalationDesk",
      "metrics": {
        "openCases": 11,
        "totalValue": 1430000,
        "highRisk": 11,
        "overdue": 4,
        "avgAgeDays": 12,
        "slaBreached": 2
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
      "target": "investigation",
      "kind": "normal",
      "label": "standard"
    },
    {
      "id": "e4",
      "source": "riskDecision",
      "target": "escalatedReview",
      "kind": "escalation",
      "label": "high risk or value > 50k",
      "condition": "highRisk = true OR totalValue > 50000",
      "animated": true
    },
    {
      "id": "e5",
      "source": "investigation",
      "target": "closed",
      "kind": "normal"
    },
    {
      "id": "e6",
      "source": "escalatedReview",
      "target": "closed",
      "kind": "normal"
    }
  ],
  "layout": {
    "direction": "LR"
  },
  "metadata": {
    "entryNodeId": "backlog",
    "templateClass": "escalation"
  }
}
6. Built-in template 3 — Evidence Collection & Rework Flow
6.1 Template metadata
{
  "templateId": "evidence-rework-template-v1",
  "name": "Evidence Collection & Rework Flow",
  "description": "Audit workflow with evidence request, wait states, and return loops for incomplete submissions or failed review.",
  "category": "system",
  "tags": ["evidence", "rework", "return-loop"],
  "complexity": "advanced",
  "recommendedFor": ["document-driven audits", "evidence collection workflows", "iterative review"],
  "starterPrompts": [
    "Add escalation for evidence overdue by more than 7 days",
    "Rename Awaiting Evidence to Awaiting Client Response",
    "Add a terminal path for abandoned cases"
  ]
}
6.2 Template workflow
{
  "workflowId": "evidence-rework-flow",
  "name": "Evidence Collection & Rework Flow",
  "description": "Audit workflow with evidence request and rework handling.",
  "derivedFrom": "evidence-rework-template-v1",
  "nodes": [
    {
      "id": "backlog",
      "type": "state",
      "label": "Backlog",
      "subtitle": "Incoming cases",
      "icon": "inbox",
      "appView": "backlogWorkbench",
      "metrics": {
        "openCases": 76,
        "totalValue": 1640000,
        "highRisk": 8,
        "overdue": 4,
        "avgAgeDays": 8,
        "slaBreached": 1
      },
      "visualState": "normal"
    },
    {
      "id": "triage",
      "type": "state",
      "label": "Triage",
      "subtitle": "Initial assessment",
      "icon": "rule",
      "appView": "triageWorkbench",
      "metrics": {
        "openCases": 24,
        "totalValue": 410000,
        "highRisk": 3,
        "overdue": 1,
        "avgAgeDays": 5,
        "slaBreached": 0
      },
      "visualState": "normal"
    },
    {
      "id": "investigation",
      "type": "state",
      "label": "Investigation",
      "subtitle": "Primary review",
      "icon": "search",
      "appView": "investigationWorkbench",
      "metrics": {
        "openCases": 18,
        "totalValue": 580000,
        "highRisk": 2,
        "overdue": 2,
        "avgAgeDays": 9,
        "slaBreached": 1
      },
      "visualState": "normal"
    },
    {
      "id": "awaitingEvidence",
      "type": "state",
      "label": "Awaiting Evidence",
      "subtitle": "Waiting on submission",
      "icon": "hourglass_top",
      "appView": "evidenceTracker",
      "metrics": {
        "openCases": 15,
        "totalValue": 490000,
        "highRisk": 2,
        "overdue": 5,
        "avgAgeDays": 16,
        "slaBreached": 3
      },
      "visualState": "warning"
    },
    {
      "id": "review",
      "type": "state",
      "label": "Review",
      "subtitle": "Quality and sign-off",
      "icon": "fact_check",
      "appView": "reviewWorkbench",
      "metrics": {
        "openCases": 9,
        "totalValue": 210000,
        "highRisk": 1,
        "overdue": 1,
        "avgAgeDays": 6,
        "slaBreached": 0
      },
      "visualState": "normal"
    },
    {
      "id": "rework",
      "type": "return",
      "label": "Rework",
      "subtitle": "Correction required",
      "icon": "replay",
      "appView": "reworkWorkbench",
      "metrics": {
        "openCases": 6,
        "totalValue": 130000,
        "highRisk": 0,
        "overdue": 1,
        "avgAgeDays": 7,
        "slaBreached": 0
      },
      "visualState": "warning"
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
      "target": "investigation",
      "kind": "normal"
    },
    {
      "id": "e3",
      "source": "investigation",
      "target": "awaitingEvidence",
      "kind": "conditional",
      "label": "evidence required",
      "condition": "missingEvidence = true"
    },
    {
      "id": "e4",
      "source": "awaitingEvidence",
      "target": "review",
      "kind": "normal",
      "label": "received"
    },
    {
      "id": "e5",
      "source": "review",
      "target": "closed",
      "kind": "normal",
      "label": "approved"
    },
    {
      "id": "e6",
      "source": "review",
      "target": "rework",
      "kind": "return",
      "label": "changes required"
    },
    {
      "id": "e7",
      "source": "rework",
      "target": "investigation",
      "kind": "return",
      "label": "resubmitted"
    }
  ],
  "layout": {
    "direction": "LR"
  },
  "metadata": {
    "entryNodeId": "backlog",
    "templateClass": "evidence-rework"
  }
}
7. Sample draft version record
{
  "versionId": "ver-standard-audit-flow-7",
  "workflowId": "standard-audit-flow",
  "name": "Standard Audit Flow",
  "versionNumber": 7,
  "parentVersionId": "ver-standard-audit-flow-6",
  "environment": "simulation",
  "status": "draft",
  "changeSummary": "Added escalation from Investigation to Escalated Review for high-value cases.",
  "createdBy": "demo.user",
  "createdAt": "2026-03-12T10:00:00Z",
  "updatedAt": "2026-03-12T12:30:00Z",
  "validation": {
    "status": "passed",
    "messages": []
  }
}
8. Sample UAT version record
{
  "versionId": "ver-standard-audit-flow-8",
  "workflowId": "standard-audit-flow",
  "name": "Standard Audit Flow",
  "versionNumber": 8,
  "parentVersionId": "ver-standard-audit-flow-7",
  "environment": "uat",
  "status": "uat",
  "changeSummary": "Promoted validated high-value escalation variant to UAT.",
  "createdBy": "demo.user",
  "createdAt": "2026-03-12T13:00:00Z",
  "updatedAt": "2026-03-12T13:00:00Z",
  "validation": {
    "status": "passed",
    "messages": []
  }
}
9. Sample production version record
{
  "versionId": "ver-standard-audit-flow-5",
  "workflowId": "standard-audit-flow",
  "name": "Standard Audit Flow",
  "versionNumber": 5,
  "parentVersionId": "ver-standard-audit-flow-4",
  "environment": "production",
  "status": "production",
  "changeSummary": "Current active production workflow.",
  "createdBy": "system.publish",
  "createdAt": "2026-03-10T09:00:00Z",
  "updatedAt": "2026-03-10T09:00:00Z",
  "validation": {
    "status": "passed",
    "messages": []
  }
}
10. Sample validation outputs
10.1 Passed
{
  "status": "warning",
  "messages": [
    {
      "code": "RETURN_LOOP_WITHOUT_SECONDARY_EXIT",
      "severity": "warning",
      "message": "Return path from Review to Rework increases re-entry risk and should be reviewed for throughput impact.",
      "nodeId": "rework"
    }
  ]
}
10.3 Failed
{
  "status": "failed",
  "messages": [
    {
      "code": "MISSING_TERMINAL_NODE",
      "severity": "error",
      "message": "Workflow must include at least one terminal node."
    },
    {
      "code": "EDGE_TARGET_NOT_FOUND",
      "severity": "error",
      "message": "Edge e7 references missing target node 'seniorReview'.",
      "edgeId": "e7"
    }
  ]
}
11. Sample diff output
{
  "summary": "1 node added, 1 edge added, 1 validation state changed.",
  "nodesAdded": [
    {
      "id": "escalatedReview",
      "label": "Escalated Review"
    }
  ],
  "nodesRemoved": [],
  "nodesUpdated": [],
  "edgesAdded": [
    {
      "id": "e_new_escalation",
      "source": "investigation",
      "target": "escalatedReview",
      "kind": "escalation"
    }
  ],
  "edgesRemoved": [],
  "edgesUpdated": [],
  "validationChanges": [
    {
      "from": "warning",
      "to": "passed"
    }
  ]
}
12. Sample activity feed events
[
  {
    "id": "act1",
    "type": "metric-update",
    "timestamp": "2026-03-12T10:02:10Z",
    "title": "Backlog increased",
    "description": "Open cases in Backlog increased from 120 to 124.",
    "relatedNodeId": "backlog"
  },
  {
    "id": "act2",
    "type": "case-move",
    "timestamp": "2026-03-12T10:03:42Z",
    "title": "Cases routed to Investigation",
    "description": "5 cases moved from Assigned to Investigation.",
    "relatedNodeId": "investigation"
  },
  {
    "id": "act3",
    "type": "chat-edit",
    "timestamp": "2026-03-12T10:06:11Z",
    "title": "Workflow updated by chat",
    "description": "Added escalation path from Investigation to Escalated Review.",
    "relatedVersionId": "ver-standard-audit-flow-7"
  },
  {
    "id": "act4",
    "type": "promotion",
    "timestamp": "2026-03-12T13:00:00Z",
    "title": "Promoted to UAT",
    "description": "Draft version 7 promoted to UAT as version 8.",
    "relatedVersionId": "ver-standard-audit-flow-8"
  }
]
13. Sample chat instruction to patch operation mappings
13.1 Rename a node

User instruction:
Rename Backlog to Intake Queue
Expected structured patch result:
{
  "summary": "Renamed Backlog to Intake Queue.",
  "outputType": "patch-operations",
  "patchOperations": [
    {
      "op": "update-node",
      "nodeId": "backlog",
      "changes": {
        "label": "Intake Queue"
      }
    }
  ]
}
13.2 Add escalation path

User instruction:

Add an escalation path from Investigation to Escalated Review when case value exceeds 50000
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
13.3 Add return path

User instruction:

Return failed reviews to Investigation
{
  "summary": "Added return path from Review to Investigation for failed reviews.",
  "outputType": "patch-operations",
  "patchOperations": [
    {
      "op": "add-edge",
      "edge": {
        "id": "e_review_investigation_return",
        "source": "review",
        "target": "investigation",
        "kind": "return",
        "label": "failed review"
      }
    }
  ]
}
14. Sample promotion records
14.1 Draft to UAT
{
  "promotionId": "promo-001",
  "sourceVersionId": "ver-standard-audit-flow-7",
  "targetEnvironment": "uat",
  "resultVersionId": "ver-standard-audit-flow-8",
  "status": "completed",
  "validationStatus": "passed",
  "timestamp": "2026-03-12T13:00:00Z"
}
14.2 UAT to Production
{
  "promotionId": "promo-002",
  "sourceVersionId": "ver-standard-audit-flow-8",
  "targetEnvironment": "production",
  "resultVersionId": "ver-standard-audit-flow-9",
  "status": "completed",
  "validationStatus": "passed",
  "timestamp": "2026-03-12T15:20:00Z"
}
15. Sample mocked datasets by environment
15.1 Simulation dataset characteristics
{
  "environment": "simulation",
  "profile": "synthetic",
  "characteristics": {
    "eventFrequency": "high",
    "volatility": "high",
    "caseMix": "demonstration-friendly",
    "spikeProbability": "elevated"
  }
}
15.2 UAT dataset characteristics
{
  "environment": "uat",
  "profile": "pre-production-like",
  "characteristics": {
    "eventFrequency": "moderate",
    "volatility": "moderate",
    "caseMix": "more realistic",
    "spikeProbability": "reduced"
  }
}
15.3 Production dataset characteristics
{
  "environment": "production",
  "profile": "active-published-view",
  "characteristics": {
    "eventFrequency": "view-only in POC",
    "volatility": "n/a",
    "caseMix": "current published version",
    "spikeProbability": "n/a"
  }
}
16. OpenAI structured output guidance

This section provides the canonical prompt and output contract for OpenAI-backed workflow generation in the DetectX Workflow Studio POC.

16.1 Recommended generation modes

Use two modes:

new workflow generation

existing workflow update

For workflow updates, prefer returning patch operations rather than regenerating the full workflow unless the requested change is broad.

16.2 Canonical system prompt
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
16.3 Example output shape for full workflow generation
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
16.4 Example output shape for patch operation generation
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
16.5 Example user instruction for new workflow generation
Create an audit workflow with backlog, triage, investigation, evidence request, escalated review for high-value cases, and closure.
16.6 Example user instruction for workflow update
Add an escalation path from Investigation to Escalated Review when the case value exceeds 50000, and keep the existing flow unchanged otherwise.
16.7 Example prompt assembly for update mode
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
16.8 Recommendation

For the POC:

use mock mode by default for deterministic demos

implement OpenAI mode behind a service flag

use patch operations for edits

use full workflow generation for new template/workflow creation

validate every model response before apply
