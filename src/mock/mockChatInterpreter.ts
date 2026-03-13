import type {
  ChatCommandResult,
  WorkflowDefinition,
  WorkflowNode,
  WorkflowPatchOperation,
} from '../domain/models/workflow';
import { createId, slugify } from '../utils/ids';

function findNodeByLabel(workflow: WorkflowDefinition, term: string) {
  const normalized = term.trim().toLowerCase();

  return workflow.nodes.find(
    (node) =>
      node.id.toLowerCase() === normalized ||
      node.label.trim().toLowerCase() === normalized,
  );
}

function buildEscalationNode(label: string): WorkflowNode {
  return {
    id: slugify(label),
    type: 'escalation',
    label,
    subtitle: 'Senior handling',
    icon: 'priority_high',
    appView: 'escalationDesk',
    metrics: {
      openCases: 0,
      totalValue: 0,
      highRisk: 0,
      overdue: 0,
      avgAgeDays: 0,
      slaBreached: 0,
    },
    visualState: 'critical',
  };
}

export function interpretChatCommand(
  workflow: WorkflowDefinition,
  input: string,
): ChatCommandResult {
  const trimmed = input.trim();

  const renameMatch = trimmed.match(/^rename\s+(.+?)\s+to\s+(.+)$/i);
  if (renameMatch) {
    const [, currentLabel, nextLabel] = renameMatch;
    const node = findNodeByLabel(workflow, currentLabel);

    if (!node) {
      return {
        summary: `Could not find a node matching "${currentLabel}".`,
        patchOperations: [],
      };
    }

    return {
      summary: `Renamed ${node.label} to ${nextLabel.trim()}.`,
      patchOperations: [
        {
          op: 'update-node',
          nodeId: node.id,
          changes: {
            label: nextLabel.trim(),
          },
        },
      ],
    };
  }

  const escalationMatch = trimmed.match(
    /^add an escalation path from (.+?) to (.+?) when (.+)$/i,
  );
  if (escalationMatch) {
    const [, sourceLabel, targetLabel, condition] = escalationMatch;
    const sourceNode = findNodeByLabel(workflow, sourceLabel);

    if (!sourceNode) {
      return {
        summary: `Could not find a node matching "${sourceLabel}".`,
        patchOperations: [],
      };
    }

    const existingTarget =
      findNodeByLabel(workflow, targetLabel) ?? buildEscalationNode(targetLabel);
    const patches: WorkflowPatchOperation[] = [];

    if (!findNodeByLabel(workflow, targetLabel)) {
      patches.push({ op: 'add-node', node: existingTarget });
    }

    patches.push({
      op: 'add-edge',
      edge: {
        id: createId(`e-${sourceNode.id}-${existingTarget.id}`),
        source: sourceNode.id,
        target: existingTarget.id,
        kind: 'escalation',
        label: condition.replace(/case value exceeds/i, 'value >').trim(),
        condition: condition.trim(),
        animated: true,
      },
    });

    return {
      summary: `Added conditional escalation from ${sourceNode.label} to ${existingTarget.label}.`,
      patchOperations: patches,
    };
  }

  const returnMatch = trimmed.match(
    /^(?:return|add a return path from)\s+(.+?)\s+to\s+(.+)$/i,
  );
  if (returnMatch) {
    const [, sourceLabel, targetLabel] = returnMatch;
    const sourceNode = findNodeByLabel(workflow, sourceLabel);
    const targetNode = findNodeByLabel(workflow, targetLabel);

    if (!sourceNode || !targetNode) {
      return {
        summary: 'Could not resolve the return path endpoints.',
        patchOperations: [],
      };
    }

    return {
      summary: `Added return path from ${sourceNode.label} to ${targetNode.label}.`,
      patchOperations: [
        {
          op: 'add-edge',
          edge: {
            id: createId(`e-${sourceNode.id}-${targetNode.id}-return`),
            source: sourceNode.id,
            target: targetNode.id,
            kind: 'return',
            label: 'failed review',
          },
        },
      ],
    };
  }

  const removeMatch = trimmed.match(/^remove(?: the)? stage (.+)$/i);
  if (removeMatch) {
    const [, label] = removeMatch;
    const node = findNodeByLabel(workflow, label);

    if (!node) {
      return {
        summary: `Could not find a node matching "${label}".`,
        patchOperations: [],
      };
    }

    return {
      summary: `Removed ${node.label} and its connected paths.`,
      patchOperations: [{ op: 'remove-node', nodeId: node.id }],
    };
  }

  return {
    summary:
      'Mock interpreter supports rename, escalation path, return path, and remove stage commands.',
    patchOperations: [],
  };
}
