import type { WorkflowDefinition, WorkflowVersion } from '../../domain/models/workflow';
import { SurfacePanel } from '../layout/SurfacePanel';

type JsonPanelProps = {
  workflow: WorkflowDefinition;
  version?: WorkflowVersion;
};

export function JsonPanel({ workflow, version }: JsonPanelProps) {
  return (
    <SurfacePanel className="h-full overflow-hidden">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
        Model inspector
      </p>
      <h3 className="mt-1 text-xl font-semibold text-ink">Workflow JSON</h3>
      <div className="mt-4 rounded-[22px] border border-slate-200 bg-slate-950 p-4 text-sm text-slate-100">
        <pre className="max-h-[620px] overflow-auto whitespace-pre-wrap break-all font-mono text-[12px] leading-6">
          {JSON.stringify(
            {
              version: version
                ? {
                    versionId: version.versionId,
                    environment: version.environment,
                    status: version.status,
                    validation: version.validation,
                  }
                : undefined,
              workflow,
            },
            null,
            2,
          )}
        </pre>
      </div>
    </SurfacePanel>
  );
}
