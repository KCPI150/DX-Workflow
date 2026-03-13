import { useEffect, useMemo, useState } from 'react';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'framer-motion';
import { ActivityFeed } from '../components/activity/ActivityFeed';
import { ChatPanel } from '../components/chat/ChatPanel';
import { DetailPanel } from '../components/details/DetailPanel';
import { EnvironmentSwitcher } from '../components/environment/EnvironmentSwitcher';
import { JsonPanel } from '../components/json/JsonPanel';
import { SurfacePanel } from '../components/layout/SurfacePanel';
import { TemplateGallery } from '../components/templates/TemplateGallery';
import { ValidationPanel } from '../components/validation/ValidationPanel';
import { VersionsPanel } from '../components/versions/VersionsPanel';
import { WorkflowCanvas } from '../components/workflow/WorkflowCanvas';
import type { RightRailTab } from '../domain/models/workflow';
import { useAppStore } from '../store/appStore';

const tabs: Array<{ id: RightRailTab; label: string }> = [
  { id: 'chat', label: 'Chat' },
  { id: 'details', label: 'Details' },
  { id: 'json', label: 'JSON' },
  { id: 'activity', label: 'Activity' },
  { id: 'versions', label: 'Versions' },
  { id: 'validation', label: 'Validation' },
];

type WorkspaceMode = 'view' | 'edit';

export function App() {
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>();
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('view');
  const store = useAppStore();

  useEffect(() => {
    const timer = window.setInterval(() => {
      useAppStore.getState().tickSimulation();
    }, 2400);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedTemplateId && store.templates[0]) {
      setSelectedTemplateId(store.templates[0].templateId);
    }
  }, [selectedTemplateId, store.templates]);

  const currentVersion = useMemo(
    () =>
      store.versions.find((version) => version.versionId === store.selectedVersionId),
    [store.selectedVersionId, store.versions],
  );
  const workflowVersions = useMemo(
    () =>
      store.versions
        .filter((version) => version.workflowId === store.currentWorkflowId)
        .sort((a, b) => b.versionNumber - a.versionNumber),
    [store.currentWorkflowId, store.versions],
  );
  const currentTemplate = useMemo(
    () =>
      store.templates.find(
        (template) =>
          template.templateId === store.liveWorkflow.derivedFrom ||
          template.workflow.workflowId === store.currentWorkflowId,
      ),
    [store.currentWorkflowId, store.liveWorkflow.derivedFrom, store.templates],
  );
  const selectedNode = useMemo(
    () =>
      store.liveWorkflow.nodes.find((node) => node.id === store.selectedNodeId),
    [store.liveWorkflow.nodes, store.selectedNodeId],
  );
  const workflowList = useMemo(() => {
    const seen = new Set<string>();
    return store.versions.filter((version) => {
      if (seen.has(version.workflowId)) {
        return false;
      }

      seen.add(version.workflowId);
      return true;
    });
  }, [store.versions]);

  if (!currentVersion) {
    return null;
  }

  const validation = currentVersion.validation;
  const editPanel = {
    chat: (
      <ChatPanel
        template={currentTemplate}
        mode={store.chatMode}
        openAiEnabled={store.openAiEnabled}
        lastResult={store.lastChatResult}
        onSend={store.runMockChat}
      />
    ),
    details: (
      <DetailPanel workflow={store.liveWorkflow} node={selectedNode} />
    ),
    json: <JsonPanel workflow={store.liveWorkflow} version={currentVersion} />,
    activity: <ActivityFeed items={store.activity} />,
    versions: (
      <VersionsPanel
        currentVersion={currentVersion}
        versions={workflowVersions}
        comparisonVersionId={store.comparisonVersionId}
        comparisonDiff={store.comparisonDiff}
        onSelect={store.selectVersion}
        onCompare={store.compareWithVersion}
        onRestore={store.restoreAsDraft}
      />
    ),
    validation: <ValidationPanel validation={validation} />,
  }[store.activeRightTab];
  const isEditMode = workspaceMode === 'edit';

  return (
    <div className="min-h-screen px-4 py-4 text-slate-900 lg:px-6">
      <div className="app-backdrop pointer-events-none fixed inset-0" />
      <div className="relative flex min-h-[calc(100vh-2rem)] flex-col gap-4">
        <SurfacePanel className="px-6 py-4">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary-base)]">
                DetectX Workflow Studio
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {isEditMode
                  ? 'Editing controls are enabled for draft and promotion work.'
                  : 'Monitoring mode shows only the active workflow and node details.'}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="min-w-[220px]">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Environment
                </p>
                <EnvironmentSwitcher
                  value={store.selectedEnvironment}
                  onChange={store.selectEnvironment}
                />
              </div>
              <div className="min-w-[180px]">
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Mode
                </p>
                <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100/80 p-1">
                  {(['view', 'edit'] as WorkspaceMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setWorkspaceMode(mode)}
                      className={clsx(
                        'rounded-xl px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] transition',
                        workspaceMode === mode
                          ? 'bg-[var(--color-primary-base)] text-white shadow-sm'
                          : 'text-slate-600 hover:bg-white hover:text-slate-900',
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </SurfacePanel>

        <div
          className={clsx(
            'grid flex-1 gap-4',
            isEditMode
              ? 'xl:grid-cols-[300px_minmax(0,1fr)_360px]'
              : 'xl:grid-cols-[minmax(0,1fr)_360px]',
          )}
        >
          {isEditMode ? (
            <div className="space-y-3">
              <SurfacePanel>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                      Workflow context
                    </p>
                    <h2 className="mt-1 text-xl font-semibold text-ink">
                      Active workflow
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={store.openTemplateGallery}
                    className="rounded-full bg-ember px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-white transition hover:bg-[var(--color-primary-hover)]"
                  >
                    Templates
                  </button>
                </div>

                <div className="mt-4 space-y-2">
                  {workflowList.map((workflow) => (
                    <button
                      key={workflow.workflowId}
                      type="button"
                      onClick={() => store.selectWorkflow(workflow.workflowId)}
                      className={clsx(
                        'w-full rounded-[20px] border p-3 text-left transition',
                        workflow.workflowId === store.currentWorkflowId
                          ? 'border-ember bg-ember text-white'
                          : 'border-slate-200 bg-white/80 text-slate-700 hover:border-slate-300',
                      )}
                    >
                      <p className="text-sm font-semibold">{workflow.name}</p>
                      <p
                        className={clsx(
                          'mt-1 text-xs',
                          workflow.workflowId === store.currentWorkflowId
                            ? 'text-white/75'
                            : 'text-slate-500',
                        )}
                      >
                        {workflow.environment} · v{workflow.versionNumber}
                      </p>
                    </button>
                  ))}
                </div>
              </SurfacePanel>

              <SurfacePanel>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Simulation controls
                </p>
                <div className="mt-4 rounded-[22px] bg-slate-100/80 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-slate-500">
                    Scenario
                  </p>
                  <select
                    value={store.selectedScenario}
                    onChange={(event) =>
                      store.setScenario(
                        event.target.value as typeof store.selectedScenario,
                      )
                    }
                    className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-medium outline-none"
                  >
                    <option value="normal-operations">Normal Operations</option>
                    <option value="backlog-surge">Backlog Surge</option>
                    <option value="high-risk-spike">High-Risk Spike</option>
                    <option value="escalation-storm">Escalation Storm</option>
                    <option value="sla-recovery">SLA Recovery</option>
                  </select>
                  <button
                    type="button"
                    onClick={store.toggleSimulation}
                    className="mt-3 w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-[11px] font-semibold text-slate-700"
                  >
                    {store.isSimulationRunning
                      ? 'Pause live updates'
                      : 'Resume live updates'}
                  </button>
                </div>
              </SurfacePanel>

              <SurfacePanel>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Promotion flow
                </p>
                <div className="mt-4 space-y-2">
                  {store.selectedEnvironment !== 'production' ? (
                    <button
                      type="button"
                      onClick={() => store.saveAsDraft()}
                      className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
                    >
                      Save as new draft
                    </button>
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-3 text-sm text-slate-500">
                      Production remains read-only. Create a draft or promote from UAT.
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={store.saveAsTemplate}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700"
                  >
                    Save as template
                  </button>
                  <button
                    type="button"
                    disabled={
                      currentVersion.status !== 'draft' || validation.status === 'failed'
                    }
                    onClick={() => store.promoteCurrentVersion('uat')}
                    className="w-full rounded-2xl bg-amber-500 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-amber-200"
                  >
                    Promote draft to UAT
                  </button>
                  <button
                    type="button"
                    disabled={
                      currentVersion.status !== 'uat' || validation.status === 'failed'
                    }
                    onClick={() => store.promoteCurrentVersion('production')}
                    className="w-full rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-emerald-200"
                  >
                    Promote UAT to Production
                  </button>
                </div>
              </SurfacePanel>
            </div>
          ) : null}

          <WorkflowCanvas
            workflow={store.liveWorkflow}
            highlightedNodeIds={store.highlightedNodeIds}
            onNodeSelect={store.selectNode}
            onNodeMove={store.updateNodePosition}
            onResetLayout={store.resetCanvasLayout}
            isEditable={isEditMode}
          />

          <div className="space-y-4">
            {isEditMode ? (
              <>
                <SurfacePanel className="overflow-hidden p-2">
                  <div className="grid grid-cols-3 gap-2 xl:grid-cols-2 2xl:grid-cols-3">
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => store.setRightTab(tab.id)}
                        className={clsx(
                          'rounded-2xl px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] transition',
                          store.activeRightTab === tab.id
                            ? 'bg-ember text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                        )}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </SurfacePanel>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={store.activeRightTab}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.18 }}
                  >
                    {editPanel}
                  </motion.div>
                </AnimatePresence>
              </>
            ) : (
              <DetailPanel workflow={store.liveWorkflow} node={selectedNode} />
            )}
          </div>
        </div>
      </div>

      <TemplateGallery
        open={store.isTemplateGalleryOpen}
        templates={store.templates}
        selectedTemplateId={selectedTemplateId}
        onClose={store.closeTemplateGallery}
        onSelect={setSelectedTemplateId}
        onCreateDraft={store.createDraftFromTemplate}
      />
    </div>
  );
}
