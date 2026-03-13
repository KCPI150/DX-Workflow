import type {
  ValidationMessage,
  ValidationResult,
  WorkflowDefinition,
} from '../models/workflow';

function pushMessage(
  messages: ValidationMessage[],
  message: ValidationMessage,
) {
  messages.push(message);
}

function duplicateIds(values: string[]) {
  const seen = new Set<string>();
  const duplicates = new Set<string>();

  values.forEach((value) => {
    if (seen.has(value)) {
      duplicates.add(value);
      return;
    }

    seen.add(value);
  });

  return [...duplicates];
}

export function validateWorkflow(workflow: WorkflowDefinition): ValidationResult {
  const messages: ValidationMessage[] = [];
  const nodeIds = workflow.nodes.map((node) => node.id);
  const edgeIds = workflow.edges.map((edge) => edge.id);
  const duplicateNodeIds = duplicateIds(nodeIds);
  const duplicateEdgeIds = duplicateIds(edgeIds);

  duplicateNodeIds.forEach((id) =>
    pushMessage(messages, {
      code: 'DUPLICATE_NODE_ID',
      severity: 'error',
      message: `Node ID "${id}" is duplicated.`,
      nodeId: id,
    }),
  );

  duplicateEdgeIds.forEach((id) =>
    pushMessage(messages, {
      code: 'DUPLICATE_EDGE_ID',
      severity: 'error',
      message: `Edge ID "${id}" is duplicated.`,
      edgeId: id,
    }),
  );

  const nodeMap = new Map(workflow.nodes.map((node) => [node.id, node]));
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, number>();

  workflow.nodes.forEach((node) => {
    incoming.set(node.id, 0);
    outgoing.set(node.id, 0);

    if (
      ['state', 'escalation', 'return'].includes(node.type) &&
      !node.appView
    ) {
      pushMessage(messages, {
        code: 'MISSING_APP_VIEW',
        severity: 'warning',
        message: `Node "${node.label}" should include an appView for drill-down credibility.`,
        nodeId: node.id,
      });
    }
  });

  workflow.edges.forEach((edge) => {
    if (!nodeMap.has(edge.source)) {
      pushMessage(messages, {
        code: 'EDGE_SOURCE_NOT_FOUND',
        severity: 'error',
        message: `Edge ${edge.id} references missing source node "${edge.source}".`,
        edgeId: edge.id,
      });
    }

    if (!nodeMap.has(edge.target)) {
      pushMessage(messages, {
        code: 'EDGE_TARGET_NOT_FOUND',
        severity: 'error',
        message: `Edge ${edge.id} references missing target node "${edge.target}".`,
        edgeId: edge.id,
      });
    }

    incoming.set(edge.target, (incoming.get(edge.target) ?? 0) + 1);
    outgoing.set(edge.source, (outgoing.get(edge.source) ?? 0) + 1);

    if (
      (edge.kind === 'conditional' || edge.kind === 'escalation') &&
      !edge.label &&
      !edge.condition
    ) {
      pushMessage(messages, {
        code: 'INVALID_ROUTING_METADATA',
        severity: 'warning',
        message: `Edge ${edge.id} should include a label or condition.`,
        edgeId: edge.id,
      });
    }
  });

  if (!workflow.nodes.some((node) => node.type === 'terminal')) {
    pushMessage(messages, {
      code: 'MISSING_TERMINAL_NODE',
      severity: 'error',
      message: 'Workflow must include at least one terminal node.',
    });
  }

  workflow.nodes.forEach((node) => {
    const nodeIncoming = incoming.get(node.id) ?? 0;
    const nodeOutgoing = outgoing.get(node.id) ?? 0;
    const isEntry = workflow.metadata?.entryNodeId === node.id;

    if (!isEntry && nodeIncoming === 0) {
      pushMessage(messages, {
        code: 'UNREACHABLE_ENTRYLESS_NODE',
        severity: 'warning',
        message: `Node "${node.label}" has no inbound path.`,
        nodeId: node.id,
      });
    }

    if (nodeIncoming === 0 && nodeOutgoing === 0 && workflow.nodes.length > 1) {
      pushMessage(messages, {
        code: 'ORPHANED_NODE',
        severity: 'error',
        message: `Node "${node.label}" is orphaned from the workflow.`,
        nodeId: node.id,
      });
    }
  });

  const startNodeId = workflow.metadata?.entryNodeId ?? workflow.nodes[0]?.id;

  if (startNodeId) {
    const queue = [startNodeId];
    const visited = new Set<string>(queue);

    while (queue.length) {
      const current = queue.shift()!;
      workflow.edges
        .filter((edge) => edge.source === current)
        .forEach((edge) => {
          if (!visited.has(edge.target)) {
            visited.add(edge.target);
            queue.push(edge.target);
          }
        });
    }

    workflow.nodes
      .filter((node) => !visited.has(node.id))
      .forEach((node) => {
        pushMessage(messages, {
          code: 'UNREACHABLE_NODE',
          severity: 'error',
          message: `Node "${node.label}" cannot be reached from the entry path.`,
          nodeId: node.id,
        });
      });
  }

  const status = messages.some((message) => message.severity === 'error')
    ? 'failed'
    : messages.some((message) => message.severity === 'warning')
      ? 'warning'
      : 'passed';

  return { status, messages };
}
