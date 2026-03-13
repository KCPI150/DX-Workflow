import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ActivityItem,
  ChatCommandResult,
  Environment,
  RightRailTab,
  ScenarioId,
  TemplateDefinition,
  VersionDiff,
  WorkflowDefinition,
  WorkflowVersion,
} from '../domain/models/workflow';
import { diffVersions } from '../domain/diff/diffService';
import { validateWorkflow } from '../domain/validators/validationService';
import { interpretChatCommand } from '../mock/mockChatInterpreter';
import { simulateWorkflowTick } from '../mock/mockEventStream';
import { createSeedSnapshot } from '../seed/data';
import { deepClone } from '../utils/clone';
import { createId } from '../utils/ids';
import { applyWorkflowPatches } from '../domain/services/workflowPatchService';

type AppState = {
  templates: TemplateDefinition[];
  versions: WorkflowVersion[];
  activity: ActivityItem[];
  currentWorkflowId: string;
  selectedVersionId: string;
  selectedEnvironment: Environment;
  selectedScenario: ScenarioId;
  activeRightTab: RightRailTab;
  selectedNodeId?: string;
  isTemplateGalleryOpen: boolean;
  isSimulationRunning: boolean;
  highlightedNodeIds: string[];
  highlightedEdgeIds: string[];
  comparisonVersionId?: string;
  comparisonDiff?: VersionDiff;
  lastChatResult?: ChatCommandResult;
  liveWorkflow: WorkflowDefinition;
  chatMode: 'mock' | 'openai';
  openAiEnabled: boolean;
  openTemplateGallery: () => void;
  closeTemplateGallery: () => void;
  setRightTab: (tab: RightRailTab) => void;
  setScenario: (scenario: ScenarioId) => void;
  toggleSimulation: () => void;
  selectNode: (nodeId?: string) => void;
  updateNodePosition: (nodeId: string, position: { x: number; y: number }) => void;
  resetCanvasLayout: () => void;
  selectEnvironment: (environment: Environment) => void;
  selectWorkflow: (workflowId: string) => void;
  selectVersion: (versionId: string) => void;
  createDraftFromTemplate: (templateId: string) => void;
  saveAsDraft: (summary?: string) => void;
  saveAsTemplate: () => void;
  compareWithVersion: (versionId: string) => void;
  restoreAsDraft: (versionId: string) => void;
  runMockChat: (input: string) => void;
  promoteCurrentVersion: (target: Extract<Environment, 'uat' | 'production'>) => void;
  tickSimulation: () => void;
};

function getCurrentVersion(state: Pick<AppState, 'versions' | 'selectedVersionId'>) {
  return state.versions.find((version) => version.versionId === state.selectedVersionId);
}

function latestVersionForEnvironment(
  versions: WorkflowVersion[],
  workflowId: string,
  environment: Environment,
) {
  return versions
    .filter(
      (version) =>
        version.workflowId === workflowId && version.environment === environment,
    )
    .sort((a, b) => b.versionNumber - a.versionNumber)[0];
}

function ensureEditableDraft(state: AppState): {
  draftVersion: WorkflowVersion;
  patch?: Partial<AppState>;
} | null {
  const currentVersion = getCurrentVersion(state);

  if (!currentVersion) {
    return null;
  }

  if (currentVersion.status === 'draft' && state.selectedEnvironment === 'simulation') {
    return { draftVersion: currentVersion };
  }

  const validation = validateWorkflow(state.liveWorkflow);
  const nextVersionNumber =
    Math.max(
      0,
      ...state.versions
        .filter((version) => version.workflowId === currentVersion.workflowId)
        .map((version) => version.versionNumber),
    ) + 1;

  const draftVersion: WorkflowVersion = {
    versionId: createId(`ver-${currentVersion.workflowId}`),
    workflowId: currentVersion.workflowId,
    name: state.liveWorkflow.name,
    versionNumber: nextVersionNumber,
    parentVersionId: currentVersion.versionId,
    environment: 'simulation',
    status: 'draft',
    changeSummary: `Draft forked from ${currentVersion.environment}.`,
    createdBy: 'demo.user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    workflow: deepClone(state.liveWorkflow),
    validation,
  };

  return {
    draftVersion,
    patch: {
      versions: [draftVersion, ...state.versions],
      selectedVersionId: draftVersion.versionId,
      selectedEnvironment: 'simulation',
      liveWorkflow: deepClone(draftVersion.workflow),
      activity: [
        {
          id: createId('act'),
          type: 'save',
          timestamp: new Date().toISOString(),
          title: 'Draft created',
          description: `Created draft version ${draftVersion.versionNumber} from ${currentVersion.environment}.`,
          relatedVersionId: draftVersion.versionId,
        },
        ...state.activity,
      ],
    },
  };
}

const seed = createSeedSnapshot();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      templates: seed.templates,
      versions: seed.versions,
      activity: seed.activity,
      currentWorkflowId: seed.currentWorkflowId,
      selectedVersionId: seed.selectedVersionId,
      selectedEnvironment: seed.selectedEnvironment,
      selectedScenario: seed.selectedScenario,
      activeRightTab: seed.activeRightTab,
      selectedNodeId: seed.liveWorkflow.metadata?.entryNodeId,
      isTemplateGalleryOpen: false,
      isSimulationRunning: true,
      highlightedNodeIds: [],
      highlightedEdgeIds: [],
      comparisonVersionId: undefined,
      comparisonDiff: undefined,
      lastChatResult: undefined,
      liveWorkflow: seed.liveWorkflow,
      chatMode: 'mock',
      openAiEnabled: import.meta.env.VITE_ENABLE_OPENAI === 'true',
      openTemplateGallery: () => set({ isTemplateGalleryOpen: true }),
      closeTemplateGallery: () => set({ isTemplateGalleryOpen: false }),
      setRightTab: (tab) => set({ activeRightTab: tab }),
      setScenario: (scenario) => set({ selectedScenario: scenario }),
      toggleSimulation: () =>
        set((state) => ({ isSimulationRunning: !state.isSimulationRunning })),
      selectNode: (nodeId) => set({ selectedNodeId: nodeId, activeRightTab: 'details' }),
      updateNodePosition: (nodeId, position) =>
        set((state) => {
          const editableState = ensureEditableDraft(state);
          if (!editableState) {
            return {};
          }

          const editable = editableState.draftVersion;
          const baseWorkflow = editableState.patch?.liveWorkflow ?? state.liveWorkflow;
          const baseVersions = editableState.patch?.versions ?? state.versions;
          const updatedWorkflow = deepClone(baseWorkflow);

          updatedWorkflow.nodes = updatedWorkflow.nodes.map((node) =>
            node.id === nodeId
              ? {
                  ...node,
                  positionHint: position,
                }
              : node,
          );

          const updatedVersion: WorkflowVersion = {
            ...editable,
            updatedAt: new Date().toISOString(),
            changeSummary: `Adjusted canvas layout for ${nodeId}.`,
            workflow: deepClone(updatedWorkflow),
            validation: validateWorkflow(updatedWorkflow),
          };

          return {
            ...editableState.patch,
            versions: baseVersions.map((version) =>
              version.versionId === editable.versionId ? updatedVersion : version,
            ),
            liveWorkflow: updatedWorkflow,
          };
        }),
      resetCanvasLayout: () =>
        set((state) => {
          const editableState = ensureEditableDraft(state);
          if (!editableState) {
            return {};
          }

          const editable = editableState.draftVersion;
          const baseWorkflow = editableState.patch?.liveWorkflow ?? state.liveWorkflow;
          const baseVersions = editableState.patch?.versions ?? state.versions;
          const updatedWorkflow = deepClone(baseWorkflow);

          updatedWorkflow.nodes = updatedWorkflow.nodes.map((node) => {
            const { positionHint, ...rest } = node;
            return rest;
          });

          const updatedVersion: WorkflowVersion = {
            ...editable,
            updatedAt: new Date().toISOString(),
            changeSummary: 'Reset workflow canvas layout.',
            workflow: deepClone(updatedWorkflow),
            validation: validateWorkflow(updatedWorkflow),
          };

          return {
            ...editableState.patch,
            versions: baseVersions.map((version) =>
              version.versionId === editable.versionId ? updatedVersion : version,
            ),
            liveWorkflow: updatedWorkflow,
          };
        }),
      selectEnvironment: (environment) =>
        set((state) => {
          const nextVersion =
            latestVersionForEnvironment(state.versions, state.currentWorkflowId, environment) ??
            latestVersionForEnvironment(
              state.versions,
              state.currentWorkflowId,
              'simulation',
            );

          if (!nextVersion) {
            return { selectedEnvironment: environment };
          }

          return {
            selectedEnvironment: nextVersion.environment,
            selectedVersionId: nextVersion.versionId,
            liveWorkflow: deepClone(nextVersion.workflow),
            selectedNodeId: nextVersion.workflow.metadata?.entryNodeId,
            highlightedNodeIds: [],
            highlightedEdgeIds: [],
            comparisonVersionId: undefined,
            comparisonDiff: undefined,
          };
        }),
      selectWorkflow: (workflowId) =>
        set((state) => {
          const version =
            latestVersionForEnvironment(
              state.versions,
              workflowId,
              state.selectedEnvironment,
            ) ?? latestVersionForEnvironment(state.versions, workflowId, 'simulation');

          if (!version) {
            return {};
          }

          return {
            currentWorkflowId: workflowId,
            selectedVersionId: version.versionId,
            selectedEnvironment: version.environment,
            liveWorkflow: deepClone(version.workflow),
            selectedNodeId: version.workflow.metadata?.entryNodeId,
            comparisonVersionId: undefined,
            comparisonDiff: undefined,
          };
        }),
      selectVersion: (versionId) =>
        set((state) => {
          const version = state.versions.find((item) => item.versionId === versionId);
          if (!version) {
            return {};
          }

          return {
            selectedVersionId: version.versionId,
            selectedEnvironment: version.environment,
            currentWorkflowId: version.workflowId,
            liveWorkflow: deepClone(version.workflow),
            selectedNodeId: version.workflow.metadata?.entryNodeId,
          };
        }),
      createDraftFromTemplate: (templateId) =>
        set((state) => {
          const template = state.templates.find((item) => item.templateId === templateId);
          if (!template) {
            return {};
          }

          const existingNumbers = state.versions
            .filter((version) => version.workflowId === template.workflow.workflowId)
            .map((version) => version.versionNumber);
          const nextVersionNumber = Math.max(0, ...existingNumbers) + 1;
          const workflow = deepClone(template.workflow);
          const validation = validateWorkflow(workflow);
          const nextVersion: WorkflowVersion = {
            versionId: createId(`ver-${workflow.workflowId}`),
            workflowId: workflow.workflowId,
            name: workflow.name,
            versionNumber: nextVersionNumber,
            parentVersionId: latestVersionForEnvironment(
              state.versions,
              workflow.workflowId,
              'simulation',
            )?.versionId,
            environment: 'simulation',
            status: 'draft',
            changeSummary: `Draft created from template ${template.name}.`,
            createdBy: 'demo.user',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            workflow,
            validation,
          };

          return {
            versions: [nextVersion, ...state.versions],
            currentWorkflowId: workflow.workflowId,
            selectedVersionId: nextVersion.versionId,
            selectedEnvironment: 'simulation',
            liveWorkflow: deepClone(workflow),
            selectedNodeId: workflow.metadata?.entryNodeId,
            isTemplateGalleryOpen: false,
            activity: [
              {
                id: createId('act'),
                type: 'save',
                timestamp: new Date().toISOString(),
                title: 'Draft created from template',
                description: `${template.name} opened as draft version ${nextVersion.versionNumber}.`,
                relatedVersionId: nextVersion.versionId,
              },
              ...state.activity,
            ],
          };
        }),
      saveAsDraft: (summary) =>
        set((state) => {
          const current = getCurrentVersion(state);
          if (!current) {
            return {};
          }

          const nextVersionNumber =
            Math.max(
              0,
              ...state.versions
                .filter((version) => version.workflowId === current.workflowId)
                .map((version) => version.versionNumber),
            ) + 1;
          const validation = validateWorkflow(state.liveWorkflow);
          const nextVersion: WorkflowVersion = {
            versionId: createId(`ver-${current.workflowId}`),
            workflowId: current.workflowId,
            name: state.liveWorkflow.name,
            versionNumber: nextVersionNumber,
            parentVersionId: current.versionId,
            environment: 'simulation',
            status: 'draft',
            changeSummary: summary ?? 'Saved current edits as a new draft.',
            createdBy: 'demo.user',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            workflow: deepClone(state.liveWorkflow),
            validation,
          };

          return {
            versions: [nextVersion, ...state.versions],
            selectedVersionId: nextVersion.versionId,
            selectedEnvironment: 'simulation',
            activity: [
              {
                id: createId('act'),
                type: 'save',
                timestamp: new Date().toISOString(),
                title: 'Draft saved',
                description: nextVersion.changeSummary,
                relatedVersionId: nextVersion.versionId,
              },
              ...state.activity,
            ],
          };
        }),
      saveAsTemplate: () =>
        set((state) => {
          const current = getCurrentVersion(state);
          if (!current) {
            return {};
          }

          const nextTemplate: TemplateDefinition = {
            templateId: createId('template'),
            name: `${state.liveWorkflow.name} Template`,
            description:
              'User-saved template captured from the current workflow draft.',
            category: 'user',
            tags: ['user-template', state.selectedEnvironment],
            complexity: 'moderate',
            recommendedFor: ['customized workflow reuse'],
            starterPrompts: ['Rename a stage', 'Add an escalation path'],
            workflow: deepClone(state.liveWorkflow),
          };

          return {
            templates: [nextTemplate, ...state.templates],
            activity: [
              {
                id: createId('act'),
                type: 'save',
                timestamp: new Date().toISOString(),
                title: 'Saved as template',
                description: `${current.name} captured as ${nextTemplate.name}.`,
                relatedVersionId: current.versionId,
              },
              ...state.activity,
            ],
          };
        }),
      compareWithVersion: (versionId) =>
        set((state) => {
          const current = getCurrentVersion(state);
          const baseline = state.versions.find((version) => version.versionId === versionId);

          if (!current || !baseline) {
            return {};
          }

          return {
            comparisonVersionId: baseline.versionId,
            comparisonDiff: diffVersions(current, baseline),
            activeRightTab: 'versions',
          };
        }),
      restoreAsDraft: (versionId) =>
        set((state) => {
          const baseline = state.versions.find((version) => version.versionId === versionId);
          if (!baseline) {
            return {};
          }

          const nextVersionNumber =
            Math.max(
              0,
              ...state.versions
                .filter((version) => version.workflowId === baseline.workflowId)
                .map((version) => version.versionNumber),
            ) + 1;

          const nextVersion: WorkflowVersion = {
            versionId: createId(`ver-${baseline.workflowId}`),
            workflowId: baseline.workflowId,
            name: baseline.name,
            versionNumber: nextVersionNumber,
            parentVersionId: baseline.versionId,
            environment: 'simulation',
            status: 'draft',
            changeSummary: `Restored ${baseline.versionId} into a new draft.`,
            createdBy: 'demo.user',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            workflow: deepClone(baseline.workflow),
            validation: baseline.validation,
          };

          return {
            versions: [nextVersion, ...state.versions],
            selectedVersionId: nextVersion.versionId,
            selectedEnvironment: 'simulation',
            currentWorkflowId: nextVersion.workflowId,
            liveWorkflow: deepClone(nextVersion.workflow),
            selectedNodeId: nextVersion.workflow.metadata?.entryNodeId,
            activity: [
              {
                id: createId('act'),
                type: 'save',
                timestamp: new Date().toISOString(),
                title: 'Version restored as draft',
                description: `Restored ${baseline.versionId} into draft ${nextVersion.versionId}.`,
                relatedVersionId: nextVersion.versionId,
              },
              ...state.activity,
            ],
          };
        }),
      runMockChat: (input) =>
        set((state) => {
          const editableState = ensureEditableDraft(state);
          if (!editableState) {
            return {};
          }
          const editable = editableState.draftVersion;
          const baseWorkflow = editableState.patch?.liveWorkflow ?? state.liveWorkflow;
          const baseVersions = editableState.patch?.versions ?? state.versions;
          const baseActivity = editableState.patch?.activity ?? state.activity;

          const result = interpretChatCommand(baseWorkflow, input);
          if (!result.patchOperations.length) {
            return {
              ...editableState.patch,
              lastChatResult: result,
              activeRightTab: 'chat',
            };
          }

          const updatedWorkflow = applyWorkflowPatches(baseWorkflow, result.patchOperations);
          const validation = validateWorkflow(updatedWorkflow);
          const updatedVersion: WorkflowVersion = {
            ...editable,
            name: updatedWorkflow.name,
            updatedAt: new Date().toISOString(),
            changeSummary: result.summary,
            workflow: deepClone(updatedWorkflow),
            validation,
          };
          const versions = baseVersions.map((version) =>
            version.versionId === editable.versionId ? updatedVersion : version,
          );
          const comparisonBase =
            versions
              .filter((version) => version.workflowId === editable.workflowId)
              .sort((a, b) => b.versionNumber - a.versionNumber)
              .find((version) => version.versionId !== editable.versionId) ?? editable;
          const previewDiff = diffVersions(updatedVersion, comparisonBase);

          return {
            ...editableState.patch,
            versions,
            liveWorkflow: deepClone(updatedWorkflow),
            lastChatResult: {
              ...result,
              previewDiff,
            },
            comparisonVersionId: comparisonBase.versionId,
            comparisonDiff: previewDiff,
            activeRightTab: 'chat',
            activity: [
              {
                id: createId('act'),
                type: 'chat-edit',
                timestamp: new Date().toISOString(),
                title: 'Workflow updated by chat',
                description: result.summary,
                relatedVersionId: editable.versionId,
              },
              ...baseActivity,
            ],
          };
        }),
      promoteCurrentVersion: (target) =>
        set((state) => {
          const current = getCurrentVersion(state);
          if (!current) {
            return {};
          }

          const validation = validateWorkflow(state.liveWorkflow);
          if (validation.status === 'failed') {
            return {
              activeRightTab: 'validation',
              activity: [
                {
                  id: createId('act'),
                  type: 'validation',
                  timestamp: new Date().toISOString(),
                  title: 'Promotion blocked',
                  description: `Validation failed for ${current.versionId}.`,
                  relatedVersionId: current.versionId,
                },
                ...state.activity,
              ],
            };
          }

          const nextVersionNumber =
            Math.max(
              0,
              ...state.versions
                .filter((version) => version.workflowId === current.workflowId)
                .map((version) => version.versionNumber),
            ) + 1;
          const nextVersion: WorkflowVersion = {
            versionId: createId(`ver-${current.workflowId}`),
            workflowId: current.workflowId,
            name: state.liveWorkflow.name,
            versionNumber: nextVersionNumber,
            parentVersionId: current.versionId,
            environment: target,
            status: target === 'uat' ? 'uat' : 'production',
            changeSummary:
              target === 'uat'
                ? `Promoted draft ${current.versionNumber} to UAT.`
                : `Promoted validated UAT version ${current.versionNumber} to Production.`,
            createdBy: target === 'production' ? 'system.publish' : 'demo.user',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            workflow: deepClone(state.liveWorkflow),
            validation,
          };

          return {
            versions: [nextVersion, ...state.versions],
            selectedVersionId: nextVersion.versionId,
            selectedEnvironment: target,
            activity: [
              {
                id: createId('act'),
                type: 'promotion',
                timestamp: new Date().toISOString(),
                title: target === 'uat' ? 'Promoted to UAT' : 'Promoted to Production',
                description: `${current.versionId} promoted to ${target} as ${nextVersion.versionId}.`,
                relatedVersionId: nextVersion.versionId,
              },
              ...state.activity,
            ],
          };
        }),
      tickSimulation: () =>
        set((state) => {
          const current = getCurrentVersion(state);
          if (
            !current ||
            !state.isSimulationRunning ||
            state.selectedEnvironment === 'production'
          ) {
            return {};
          }

          const next = simulateWorkflowTick({
            workflow: state.liveWorkflow,
            environment: state.selectedEnvironment,
            scenario: state.selectedScenario,
          });

          return {
            liveWorkflow: next.workflow,
            activity: [...next.activity, ...state.activity].slice(0, 40),
            highlightedNodeIds: next.highlightedNodeIds,
            highlightedEdgeIds: next.highlightedEdgeIds,
          };
        }),
    }),
    {
      name: 'detectx-workflow-studio-v6',
      partialize: (state) => ({
        templates: state.templates,
        versions: state.versions,
        activity: state.activity,
        currentWorkflowId: state.currentWorkflowId,
        selectedVersionId: state.selectedVersionId,
        selectedEnvironment: state.selectedEnvironment,
        selectedScenario: state.selectedScenario,
        activeRightTab: state.activeRightTab,
        liveWorkflow: state.liveWorkflow,
      }),
    },
  ),
);
