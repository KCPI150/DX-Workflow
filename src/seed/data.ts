import {
  templateDefinitionSchema,
  type ActivityItem,
  type Environment,
  type RightRailTab,
  type ScenarioId,
  type TemplateDefinition,
  type ValidationResult,
  type WorkflowDefinition,
  type WorkflowVersion,
} from '../domain/models/workflow';
import { validateWorkflow } from '../domain/validators/validationService';
import { systemTemplates } from './templates';
import { deepClone } from '../utils/clone';

type SeedSnapshot = {
  templates: TemplateDefinition[];
  versions: WorkflowVersion[];
  activity: ActivityItem[];
  currentWorkflowId: string;
  selectedVersionId: string;
  selectedEnvironment: Environment;
  selectedScenario: ScenarioId;
  activeRightTab: RightRailTab;
  liveWorkflow: WorkflowDefinition;
};

function at(hoursOffset: number) {
  return new Date(Date.UTC(2026, 2, 12, 8 + hoursOffset, 0, 0)).toISOString();
}

function buildVersion(input: {
  versionId: string;
  workflow: WorkflowDefinition;
  versionNumber: number;
  parentVersionId?: string;
  environment: Environment;
  status: WorkflowVersion['status'];
  changeSummary: string;
  createdAt: string;
  updatedAt?: string;
  createdBy?: string;
  validation?: ValidationResult;
}): WorkflowVersion {
  return {
    versionId: input.versionId,
    workflowId: input.workflow.workflowId,
    name: input.workflow.name,
    versionNumber: input.versionNumber,
    parentVersionId: input.parentVersionId,
    environment: input.environment,
    status: input.status,
    changeSummary: input.changeSummary,
    createdBy: input.createdBy ?? 'demo.user',
    createdAt: input.createdAt,
    updatedAt: input.updatedAt ?? input.createdAt,
    workflow: deepClone(input.workflow),
    validation: input.validation ?? validateWorkflow(input.workflow),
  };
}

function buildSeedVersions(templates: TemplateDefinition[]) {
  const standard = templates[0].workflow;
  const highRisk = templates[1].workflow;
  const evidence = templates[2].workflow;

  const versions: WorkflowVersion[] = [
    buildVersion({
      versionId: 'ver-standard-audit-flow-5',
      workflow: standard,
      versionNumber: 5,
      environment: 'production',
      status: 'production',
      changeSummary: 'Current active production workflow.',
      createdAt: at(1),
      createdBy: 'system.publish',
    }),
    buildVersion({
      versionId: 'ver-standard-audit-flow-7',
      workflow: standard,
      versionNumber: 7,
      parentVersionId: 'ver-standard-audit-flow-5',
      environment: 'simulation',
      status: 'draft',
      changeSummary:
        'Added escalation from Investigation to Escalated Review for high-value cases.',
      createdAt: at(2),
      updatedAt: at(4),
    }),
    buildVersion({
      versionId: 'ver-standard-audit-flow-8',
      workflow: standard,
      versionNumber: 8,
      parentVersionId: 'ver-standard-audit-flow-7',
      environment: 'uat',
      status: 'uat',
      changeSummary:
        'Promoted validated high-value escalation variant to UAT.',
      createdAt: at(5),
    }),
    buildVersion({
      versionId: 'ver-high-risk-escalation-flow-2',
      workflow: highRisk,
      versionNumber: 2,
      environment: 'production',
      status: 'production',
      changeSummary: 'Active production escalation flow.',
      createdAt: at(0),
      createdBy: 'system.publish',
    }),
    buildVersion({
      versionId: 'ver-high-risk-escalation-flow-3',
      workflow: highRisk,
      versionNumber: 3,
      parentVersionId: 'ver-high-risk-escalation-flow-2',
      environment: 'simulation',
      status: 'draft',
      changeSummary: 'Draft tuned for lower escalation threshold.',
      createdAt: at(3),
    }),
    buildVersion({
      versionId: 'ver-high-risk-escalation-flow-4',
      workflow: highRisk,
      versionNumber: 4,
      parentVersionId: 'ver-high-risk-escalation-flow-3',
      environment: 'uat',
      status: 'uat',
      changeSummary: 'Validated escalation changes in UAT.',
      createdAt: at(6),
    }),
    buildVersion({
      versionId: 'ver-evidence-rework-flow-1',
      workflow: evidence,
      versionNumber: 1,
      environment: 'production',
      status: 'production',
      changeSummary: 'Current published evidence collection flow.',
      createdAt: at(-1),
      createdBy: 'system.publish',
      validation: {
        status: 'warning',
        messages: [
          {
            code: 'RETURN_LOOP_WITHOUT_SECONDARY_EXIT',
            severity: 'warning',
            message:
              'Return path from Review to Rework increases re-entry risk and should be reviewed for throughput impact.',
            nodeId: 'rework',
          },
        ],
      },
    }),
    buildVersion({
      versionId: 'ver-evidence-rework-flow-2',
      workflow: evidence,
      versionNumber: 2,
      parentVersionId: 'ver-evidence-rework-flow-1',
      environment: 'simulation',
      status: 'draft',
      changeSummary: 'Draft created from template for evidence overdue handling.',
      createdAt: at(4),
      validation: {
        status: 'warning',
        messages: [
          {
            code: 'RETURN_LOOP_WITHOUT_SECONDARY_EXIT',
            severity: 'warning',
            message:
              'Return path from Review to Rework increases re-entry risk and should be reviewed for throughput impact.',
            nodeId: 'rework',
          },
        ],
      },
    }),
  ];

  return versions;
}

const seedActivity: ActivityItem[] = [
  {
    id: 'act1',
    type: 'metric-update',
    timestamp: '2026-03-12T10:02:10Z',
    title: 'Backlog increased',
    description: 'Open cases in Backlog increased from 120 to 124.',
    relatedNodeId: 'backlog',
  },
  {
    id: 'act2',
    type: 'case-move',
    timestamp: '2026-03-12T10:03:42Z',
    title: 'Cases routed to Investigation',
    description: '5 cases moved from Assigned to Investigation.',
    relatedNodeId: 'investigation',
  },
  {
    id: 'act3',
    type: 'chat-edit',
    timestamp: '2026-03-12T10:06:11Z',
    title: 'Workflow updated by chat',
    description: 'Added escalation path from Investigation to Escalated Review.',
    relatedVersionId: 'ver-standard-audit-flow-7',
  },
  {
    id: 'act4',
    type: 'promotion',
    timestamp: '2026-03-12T13:00:00Z',
    title: 'Promoted to UAT',
    description: 'Draft version 7 promoted to UAT as version 8.',
    relatedVersionId: 'ver-standard-audit-flow-8',
  },
];

export function createSeedSnapshot(): SeedSnapshot {
  const templates = templateDefinitionSchema.array().parse(systemTemplates);
  const versions = buildSeedVersions(templates);
  const currentVersion = versions.find(
    (version) => version.versionId === 'ver-standard-audit-flow-7',
  )!;

  return {
    templates,
    versions,
    activity: seedActivity,
    currentWorkflowId: currentVersion.workflowId,
    selectedVersionId: currentVersion.versionId,
    selectedEnvironment: 'simulation',
    selectedScenario: 'normal-operations',
    activeRightTab: 'chat',
    liveWorkflow: deepClone(currentVersion.workflow),
  };
}
