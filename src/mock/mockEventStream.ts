import type {
  ActivityItem,
  Environment,
  ScenarioId,
  VisualState,
  WorkflowDefinition,
} from '../domain/models/workflow';
import { createId } from '../utils/ids';
import { deepClone } from '../utils/clone';

const environmentIntensity: Record<Environment, number> = {
  simulation: 1,
  uat: 0.55,
  production: 0,
};

const scenarioProfiles: Record<
  ScenarioId,
  {
    caseDelta: [number, number];
    valueDelta: [number, number];
    riskDelta: [number, number];
    overdueDelta: [number, number];
    edgeBias?: 'escalation' | 'return';
  }
> = {
  'normal-operations': {
    caseDelta: [-3, 4],
    valueDelta: [-45000, 55000],
    riskDelta: [-1, 2],
    overdueDelta: [-1, 1],
  },
  'backlog-surge': {
    caseDelta: [3, 12],
    valueDelta: [20000, 110000],
    riskDelta: [0, 3],
    overdueDelta: [0, 2],
  },
  'high-risk-spike': {
    caseDelta: [1, 6],
    valueDelta: [80000, 180000],
    riskDelta: [1, 5],
    overdueDelta: [0, 2],
    edgeBias: 'escalation',
  },
  'escalation-storm': {
    caseDelta: [2, 8],
    valueDelta: [70000, 150000],
    riskDelta: [2, 6],
    overdueDelta: [1, 3],
    edgeBias: 'escalation',
  },
  'sla-recovery': {
    caseDelta: [-6, 1],
    valueDelta: [-90000, 20000],
    riskDelta: [-2, 0],
    overdueDelta: [-3, 0],
    edgeBias: 'return',
  },
};

function randomBetween([min, max]: [number, number]) {
  return Math.round(min + Math.random() * (max - min));
}

function deriveVisualState(
  overdue: number,
  slaBreached: number,
  highRisk: number,
): VisualState {
  if (slaBreached >= 4 || overdue >= 9 || highRisk >= 12) {
    return 'critical';
  }

  if (slaBreached >= 2 || overdue >= 4 || highRisk >= 6) {
    return 'warning';
  }

  return 'normal';
}

function isOutcomeNode(node: WorkflowDefinition['nodes'][number]) {
  return (
    node.type === 'terminal' &&
    typeof node.metrics?.processedTodayCount === 'number'
  );
}

export function simulateWorkflowTick(input: {
  workflow: WorkflowDefinition;
  environment: Environment;
  scenario: ScenarioId;
}): {
  workflow: WorkflowDefinition;
  activity: ActivityItem[];
  highlightedNodeIds: string[];
  highlightedEdgeIds: string[];
} {
  if (input.environment === 'production') {
    return {
      workflow: input.workflow,
      activity: [],
      highlightedNodeIds: [],
      highlightedEdgeIds: [],
    };
  }

  const next = deepClone(input.workflow);
  const profile = scenarioProfiles[input.scenario];
  const intensity = environmentIntensity[input.environment];
  const mutableNodes = next.nodes.filter((node) => node.metrics);
  const selectedNodes = mutableNodes
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.min(2, mutableNodes.length));
  const highlightedNodeIds: string[] = [];
  const activity: ActivityItem[] = [];
  let highlightedEdgeIds: string[] = [];

  selectedNodes.forEach((node) => {
    const metrics = node.metrics!;
    if (isOutcomeNode(node)) {
      const todayCount = Math.max(
        0,
        (metrics.processedTodayCount ?? 0) +
          Math.max(0, Math.round(randomBetween([0, 3]) * intensity)),
      );
      const todayValue = Math.max(
        0,
        (metrics.processedTodayValue ?? 0) +
          Math.max(0, Math.round(randomBetween([15000, 95000]) * intensity)),
      );
      const weekCount = Math.max(
        todayCount,
        (metrics.processedWeekCount ?? 0) +
          Math.max(0, Math.round(randomBetween([1, 6]) * intensity)),
      );
      const weekValue = Math.max(
        todayValue,
        (metrics.processedWeekValue ?? 0) +
          Math.max(0, Math.round(randomBetween([60000, 220000]) * intensity)),
      );
      const monthCount = Math.max(
        weekCount,
        (metrics.processedMonthCount ?? 0) +
          Math.max(0, Math.round(randomBetween([4, 14]) * intensity)),
      );
      const monthValue = Math.max(
        weekValue,
        (metrics.processedMonthValue ?? 0) +
          Math.max(0, Math.round(randomBetween([180000, 680000]) * intensity)),
      );

      node.metrics = {
        ...metrics,
        processedTodayCount: todayCount,
        processedTodayValue: todayValue,
        processedWeekCount: weekCount,
        processedWeekValue: weekValue,
        processedMonthCount: monthCount,
        processedMonthValue: monthValue,
      };
      highlightedNodeIds.push(node.id);
      activity.push({
        id: createId('act'),
        type: 'metric-update',
        timestamp: new Date().toISOString(),
        title: `${node.label} processed volume updated`,
        description: `Today processed moved to ${todayCount} cases and ${Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          notation: 'compact',
          maximumFractionDigits: 1,
        }).format(todayValue)}.`,
        relatedNodeId: node.id,
      });
      return;
    }

    const nextOpen = Math.max(
      0,
      (metrics.openCases ?? 0) +
        Math.round(randomBetween(profile.caseDelta) * intensity),
    );
    const nextValue = Math.max(
      0,
      (metrics.totalValue ?? 0) +
        Math.round(randomBetween(profile.valueDelta) * intensity),
    );
    const nextRisk = Math.max(
      0,
      (metrics.highRisk ?? 0) +
        Math.round(randomBetween(profile.riskDelta) * intensity),
    );
    const nextOverdue = Math.max(
      0,
      (metrics.overdue ?? 0) +
        Math.round(randomBetween(profile.overdueDelta) * intensity),
    );
    const nextSla = Math.max(
      0,
      (metrics.slaBreached ?? 0) +
        Math.round(randomBetween(profile.overdueDelta) * intensity),
    );

    node.metrics = {
      ...metrics,
      openCases: nextOpen,
      totalValue: nextValue,
      highRisk: nextRisk,
      overdue: nextOverdue,
      avgAgeDays: Math.max(
        0,
        (metrics.avgAgeDays ?? 0) + Math.round(randomBetween([-1, 2]) * intensity),
      ),
      slaBreached: nextSla,
    };
    node.visualState = deriveVisualState(nextOverdue, nextSla, nextRisk);
    highlightedNodeIds.push(node.id);

    activity.push({
      id: createId('act'),
      type: 'metric-update',
      timestamp: new Date().toISOString(),
      title: `${node.label} updated`,
      description: `Open cases shifted to ${nextOpen} and total value moved to ${Intl.NumberFormat('en-US', {
        notation: 'compact',
        maximumFractionDigits: 1,
      }).format(nextValue)}.`,
      relatedNodeId: node.id,
    });

    const candidateEdges = next.edges.filter((edge) => edge.source === node.id);
    const preferredEdges = profile.edgeBias
      ? candidateEdges.filter((edge) => edge.kind === profile.edgeBias)
      : candidateEdges;
    const chosenEdge =
      preferredEdges[0] ?? candidateEdges.sort(() => Math.random() - 0.5)[0];

    if (chosenEdge) {
      highlightedEdgeIds = [chosenEdge.id];
      next.edges = next.edges.map((edge) => ({
        ...edge,
        animated: edge.id === chosenEdge.id,
      }));
      activity.push({
        id: createId('act'),
        type: 'case-move',
        timestamp: new Date().toISOString(),
        title: `Work routed via ${chosenEdge.label ?? chosenEdge.kind}`,
        description: `${node.label} sent activity to ${chosenEdge.target}.`,
        relatedNodeId: chosenEdge.target,
      });
    }
  });

  return {
    workflow: next,
    activity,
    highlightedNodeIds,
    highlightedEdgeIds,
  };
}
