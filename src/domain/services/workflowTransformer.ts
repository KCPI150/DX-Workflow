import type { Edge, Node } from '@xyflow/react';
import type { WorkflowDefinition, WorkflowNode } from '../models/workflow';

type WorkflowNodeData = {
  node: WorkflowNode;
  isLive: boolean;
};

type LayoutMap = Record<string, { x: number; y: number }>;

function layoutWorkflow(workflow: WorkflowDefinition): LayoutMap {
  const inDegree = new Map<string, number>();
  const levels = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  workflow.nodes.forEach((node) => {
    inDegree.set(node.id, 0);
    adjacency.set(node.id, []);
  });

  workflow.edges
    .filter((edge) => edge.kind !== 'return')
    .forEach((edge) => {
      inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
      adjacency.get(edge.source)?.push(edge.target);
    });

  const entry =
    workflow.metadata?.entryNodeId ??
    workflow.nodes.find((node) => (inDegree.get(node.id) ?? 0) === 0)?.id ??
    workflow.nodes[0]?.id;
  const queue = entry ? [entry] : [];
  const visited = new Set(queue);

  if (entry) {
    levels.set(entry, 0);
  }

  while (queue.length) {
    const current = queue.shift()!;
    const nextLevel = (levels.get(current) ?? 0) + 1;

    adjacency.get(current)?.forEach((target) => {
      levels.set(target, Math.max(levels.get(target) ?? 0, nextLevel));
      if (!visited.has(target)) {
        visited.add(target);
        queue.push(target);
      }
    });
  }

  workflow.nodes.forEach((node, index) => {
    if (!levels.has(node.id)) {
      levels.set(node.id, index);
    }
  });

  const grouped = new Map<number, WorkflowNode[]>();
  workflow.nodes.forEach((node) => {
    const level = levels.get(node.id) ?? 0;
    const group = grouped.get(level) ?? [];
    group.push(node);
    grouped.set(level, group);
  });

  const positions: LayoutMap = {};
  [...grouped.entries()].forEach(([level, nodes]) => {
    nodes.forEach((node, index) => {
      const verticalSpacing = nodes.length > 2 ? 250 : 220;
      positions[node.id] = node.positionHint ?? {
        x: level * 360,
        y: index * verticalSpacing,
      };
    });
  });

  return positions;
}

export function transformWorkflowToFlow(
  workflow: WorkflowDefinition,
  highlightedNodeIds: string[],
): {
  nodes: Array<Node<WorkflowNodeData>>;
  edges: Edge[];
} {
  const positions = layoutWorkflow(workflow);

  const nodes: Array<Node<WorkflowNodeData>> = workflow.nodes.map((node) => ({
    id: node.id,
    type: 'workflowNode',
    position: positions[node.id],
    data: {
      node,
      isLive: highlightedNodeIds.includes(node.id),
    },
    draggable: true,
  }));

  const edges: Edge[] = workflow.edges.map((edge) => ({
    id: edge.id,
    type: 'workflowEdge',
    source: edge.source,
    target: edge.target,
    animated: edge.animated,
    label: edge.label,
    data: edge,
    zIndex: edge.kind === 'return' ? 2 : 1,
  }));

  return { nodes, edges };
}
