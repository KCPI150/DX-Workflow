import { z } from 'zod';

export type Environment = 'simulation' | 'uat' | 'production';
export type WorkflowNodeType =
  | 'state'
  | 'decision'
  | 'escalation'
  | 'return'
  | 'terminal';
export type VisualState =
  | 'normal'
  | 'warning'
  | 'critical'
  | 'blocked'
  | 'success';
export type WorkflowEdgeKind =
  | 'normal'
  | 'conditional'
  | 'escalation'
  | 'return';
export type WorkflowStatus =
  | 'template'
  | 'draft'
  | 'uat'
  | 'production'
  | 'archived';
export type TemplateCategory = 'system' | 'organization' | 'user';
export type ValidationStatus = 'passed' | 'warning' | 'failed';
export type ActivityType =
  | 'metric-update'
  | 'case-move'
  | 'chat-edit'
  | 'save'
  | 'promotion'
  | 'validation';
export type ScenarioId =
  | 'normal-operations'
  | 'backlog-surge'
  | 'high-risk-spike'
  | 'escalation-storm'
  | 'sla-recovery';
export type RightRailTab =
  | 'chat'
  | 'details'
  | 'json'
  | 'activity'
  | 'versions'
  | 'validation';

export type NodeMetrics = {
  openCases?: number;
  totalValue?: number;
  highRisk?: number;
  overdue?: number;
  avgAgeDays?: number;
  slaBreached?: number;
  processedTodayCount?: number;
  processedTodayValue?: number;
  processedWeekCount?: number;
  processedWeekValue?: number;
  processedMonthCount?: number;
  processedMonthValue?: number;
};

export type WorkflowNode = {
  id: string;
  type: WorkflowNodeType;
  label: string;
  subtitle?: string;
  icon?: string;
  appView?: string;
  metrics?: NodeMetrics;
  visualState?: VisualState;
  tags?: string[];
  positionHint?: { x: number; y: number };
  config?: Record<string, unknown>;
};

export type WorkflowEdge = {
  id: string;
  source: string;
  target: string;
  kind: WorkflowEdgeKind;
  label?: string;
  condition?: string;
  animated?: boolean;
};

export type WorkflowDefinition = {
  workflowId: string;
  name: string;
  description?: string;
  derivedFrom?: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  layout?: {
    direction?: 'LR' | 'TB';
  };
  metadata?: {
    entryNodeId?: string;
    templateClass?: string;
  };
};

export type TemplateDefinition = {
  templateId: string;
  name: string;
  description: string;
  category: TemplateCategory;
  tags: string[];
  complexity: 'simple' | 'moderate' | 'advanced';
  recommendedFor: string[];
  starterPrompts: string[];
  workflow: WorkflowDefinition;
};

export type ValidationMessage = {
  code: string;
  severity: 'info' | 'warning' | 'error';
  message: string;
  nodeId?: string;
  edgeId?: string;
};

export type ValidationResult = {
  status: ValidationStatus;
  messages: ValidationMessage[];
};

export type WorkflowVersion = {
  versionId: string;
  workflowId: string;
  name: string;
  versionNumber: number;
  parentVersionId?: string;
  environment: Environment;
  status: WorkflowStatus;
  changeSummary: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  workflow: WorkflowDefinition;
  validation: ValidationResult;
};

export type ActivityItem = {
  id: string;
  type: ActivityType;
  timestamp: string;
  title: string;
  description: string;
  relatedNodeId?: string;
  relatedVersionId?: string;
};

export type WorkflowPatchOperation =
  | { op: 'add-node'; node: WorkflowNode }
  | { op: 'update-node'; nodeId: string; changes: Partial<WorkflowNode> }
  | { op: 'remove-node'; nodeId: string }
  | { op: 'add-edge'; edge: WorkflowEdge }
  | { op: 'update-edge'; edgeId: string; changes: Partial<WorkflowEdge> }
  | { op: 'remove-edge'; edgeId: string }
  | { op: 'rename-workflow'; name: string };

export type VersionDiff = {
  summary: string;
  nodesAdded: Array<{ id: string; label: string }>;
  nodesRemoved: Array<{ id: string; label: string }>;
  nodesUpdated: Array<{ id: string; label: string }>;
  edgesAdded: WorkflowEdge[];
  edgesRemoved: WorkflowEdge[];
  edgesUpdated: WorkflowEdge[];
  validationChanges: Array<{ from: ValidationStatus; to: ValidationStatus }>;
};

export type ChatCommandResult = {
  summary: string;
  patchOperations: WorkflowPatchOperation[];
  previewDiff?: VersionDiff;
};

export const nodeMetricsSchema = z.object({
  openCases: z.number().nonnegative().optional(),
  totalValue: z.number().nonnegative().optional(),
  highRisk: z.number().nonnegative().optional(),
  overdue: z.number().nonnegative().optional(),
  avgAgeDays: z.number().nonnegative().optional(),
  slaBreached: z.number().nonnegative().optional(),
  processedTodayCount: z.number().nonnegative().optional(),
  processedTodayValue: z.number().nonnegative().optional(),
  processedWeekCount: z.number().nonnegative().optional(),
  processedWeekValue: z.number().nonnegative().optional(),
  processedMonthCount: z.number().nonnegative().optional(),
  processedMonthValue: z.number().nonnegative().optional(),
});

export const workflowNodeSchema = z.object({
  id: z.string(),
  type: z.enum(['state', 'decision', 'escalation', 'return', 'terminal']),
  label: z.string(),
  subtitle: z.string().optional(),
  icon: z.string().optional(),
  appView: z.string().optional(),
  metrics: nodeMetricsSchema.optional(),
  visualState: z
    .enum(['normal', 'warning', 'critical', 'blocked', 'success'])
    .optional(),
  tags: z.array(z.string()).optional(),
  positionHint: z.object({ x: z.number(), y: z.number() }).optional(),
  config: z.record(z.unknown()).optional(),
});

export const workflowEdgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  kind: z.enum(['normal', 'conditional', 'escalation', 'return']),
  label: z.string().optional(),
  condition: z.string().optional(),
  animated: z.boolean().optional(),
});

export const workflowDefinitionSchema = z.object({
  workflowId: z.string(),
  name: z.string(),
  description: z.string().optional(),
  derivedFrom: z.string().optional(),
  nodes: z.array(workflowNodeSchema),
  edges: z.array(workflowEdgeSchema),
  layout: z
    .object({
      direction: z.enum(['LR', 'TB']).optional(),
    })
    .optional(),
  metadata: z
    .object({
      entryNodeId: z.string().optional(),
      templateClass: z.string().optional(),
    })
    .optional(),
});

export const templateDefinitionSchema = z.object({
  templateId: z.string(),
  name: z.string(),
  description: z.string(),
  category: z.enum(['system', 'organization', 'user']),
  tags: z.array(z.string()),
  complexity: z.enum(['simple', 'moderate', 'advanced']),
  recommendedFor: z.array(z.string()),
  starterPrompts: z.array(z.string()),
  workflow: workflowDefinitionSchema,
});
