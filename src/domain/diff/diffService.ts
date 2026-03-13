import type {
  VersionDiff,
  WorkflowDefinition,
  WorkflowEdge,
  WorkflowVersion,
} from '../models/workflow';

function edgeDiff(
  current: WorkflowDefinition['edges'],
  baseline: WorkflowDefinition['edges'],
  type: 'added' | 'removed' | 'updated',
) {
  const baselineMap = new Map(baseline.map((edge) => [edge.id, edge]));
  const currentMap = new Map(current.map((edge) => [edge.id, edge]));

  if (type === 'added') {
    return current.filter((edge) => !baselineMap.has(edge.id));
  }

  if (type === 'removed') {
    return baseline.filter((edge) => !currentMap.has(edge.id));
  }

  return current.filter((edge) => {
    const other = baselineMap.get(edge.id);
    return other && JSON.stringify(other) !== JSON.stringify(edge);
  });
}

export function diffVersions(
  current: WorkflowVersion,
  baseline: WorkflowVersion,
): VersionDiff {
  const currentNodes = new Map(
    current.workflow.nodes.map((node) => [node.id, node]),
  );
  const baselineNodes = new Map(
    baseline.workflow.nodes.map((node) => [node.id, node]),
  );

  const nodesAdded = current.workflow.nodes
    .filter((node) => !baselineNodes.has(node.id))
    .map((node) => ({ id: node.id, label: node.label }));
  const nodesRemoved = baseline.workflow.nodes
    .filter((node) => !currentNodes.has(node.id))
    .map((node) => ({ id: node.id, label: node.label }));
  const nodesUpdated = current.workflow.nodes
    .filter((node) => {
      const other = baselineNodes.get(node.id);
      return other && JSON.stringify(other) !== JSON.stringify(node);
    })
    .map((node) => ({ id: node.id, label: node.label }));

  const edgesAdded = edgeDiff(
    current.workflow.edges,
    baseline.workflow.edges,
    'added',
  );
  const edgesRemoved = edgeDiff(
    current.workflow.edges,
    baseline.workflow.edges,
    'removed',
  );
  const edgesUpdated = edgeDiff(
    current.workflow.edges,
    baseline.workflow.edges,
    'updated',
  ) as WorkflowEdge[];

  const validationChanges =
    current.validation.status === baseline.validation.status
      ? []
      : [{ from: baseline.validation.status, to: current.validation.status }];

  const summaryParts = [
    nodesAdded.length ? `${nodesAdded.length} node added` : '',
    nodesRemoved.length ? `${nodesRemoved.length} node removed` : '',
    nodesUpdated.length ? `${nodesUpdated.length} node updated` : '',
    edgesAdded.length ? `${edgesAdded.length} edge added` : '',
    edgesRemoved.length ? `${edgesRemoved.length} edge removed` : '',
    edgesUpdated.length ? `${edgesUpdated.length} edge updated` : '',
    validationChanges.length ? 'validation state changed' : '',
  ].filter(Boolean);

  return {
    summary: summaryParts.length
      ? `${summaryParts.join(', ')}.`
      : 'No structural differences.',
    nodesAdded,
    nodesRemoved,
    nodesUpdated,
    edgesAdded,
    edgesRemoved,
    edgesUpdated,
    validationChanges,
  };
}
