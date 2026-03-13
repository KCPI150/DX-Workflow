import type {
  WorkflowDefinition,
  WorkflowPatchOperation,
} from '../models/workflow';
import { deepClone } from '../../utils/clone';

export function applyWorkflowPatches(
  workflow: WorkflowDefinition,
  operations: WorkflowPatchOperation[],
): WorkflowDefinition {
  const next = deepClone(workflow);

  operations.forEach((operation) => {
    switch (operation.op) {
      case 'add-node': {
        if (!next.nodes.some((node) => node.id === operation.node.id)) {
          next.nodes.push(operation.node);
        }
        break;
      }
      case 'update-node': {
        next.nodes = next.nodes.map((node) =>
          node.id === operation.nodeId
            ? {
                ...node,
                ...operation.changes,
                metrics: {
                  ...node.metrics,
                  ...operation.changes.metrics,
                },
              }
            : node,
        );
        break;
      }
      case 'remove-node': {
        next.nodes = next.nodes.filter((node) => node.id !== operation.nodeId);
        next.edges = next.edges.filter(
          (edge) =>
            edge.source !== operation.nodeId && edge.target !== operation.nodeId,
        );
        break;
      }
      case 'add-edge': {
        if (!next.edges.some((edge) => edge.id === operation.edge.id)) {
          next.edges.push(operation.edge);
        }
        break;
      }
      case 'update-edge': {
        next.edges = next.edges.map((edge) =>
          edge.id === operation.edgeId
            ? {
                ...edge,
                ...operation.changes,
              }
            : edge,
        );
        break;
      }
      case 'remove-edge': {
        next.edges = next.edges.filter((edge) => edge.id !== operation.edgeId);
        break;
      }
      case 'rename-workflow': {
        next.name = operation.name;
        break;
      }
    }
  });

  return next;
}
