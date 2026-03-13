import clsx from 'clsx';
import type { VersionDiff, WorkflowVersion } from '../../domain/models/workflow';
import { formatTimestamp } from '../../utils/formatters';
import { SurfacePanel } from '../layout/SurfacePanel';
import { StatusPill } from '../layout/StatusPill';

type VersionsPanelProps = {
  currentVersion?: WorkflowVersion;
  versions: WorkflowVersion[];
  comparisonVersionId?: string;
  comparisonDiff?: VersionDiff;
  onSelect: (versionId: string) => void;
  onCompare: (versionId: string) => void;
  onRestore: (versionId: string) => void;
};

export function VersionsPanel({
  currentVersion,
  versions,
  comparisonVersionId,
  comparisonDiff,
  onSelect,
  onCompare,
  onRestore,
}: VersionsPanelProps) {
  return (
    <SurfacePanel className="h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Version history
          </p>
          <h3 className="mt-1 text-xl font-semibold text-ink">
            Draft, UAT, and production lineage
          </h3>
        </div>
        {currentVersion ? (
          <StatusPill label={`v${currentVersion.versionNumber}`} tone="active" />
        ) : null}
      </div>

      <div className="mt-4 space-y-3">
        {versions.map((version) => (
          <div
            key={version.versionId}
            className={clsx(
              'rounded-[22px] border p-4 transition',
              version.versionId === currentVersion?.versionId
                ? 'border-ember bg-ember text-white'
                : 'border-slate-200 bg-white/80',
            )}
          >
            <button
              type="button"
              onClick={() => onSelect(version.versionId)}
              className="w-full text-left"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">
                    v{version.versionNumber} · {version.environment}
                  </p>
                  <p
                    className={clsx(
                      'mt-1 text-sm',
                      version.versionId === currentVersion?.versionId
                        ? 'text-white/75'
                        : 'text-slate-600',
                    )}
                  >
                    {version.changeSummary}
                  </p>
                </div>
                <StatusPill
                  label={version.status}
                  tone={
                    version.status === 'production'
                      ? 'success'
                      : version.status === 'uat'
                        ? 'warning'
                        : 'active'
                  }
                />
              </div>
            </button>
            <p
              className={clsx(
                'mt-3 text-xs',
                version.versionId === currentVersion?.versionId
                  ? 'text-white/65'
                  : 'text-slate-400',
              )}
            >
              {formatTimestamp(version.updatedAt)}
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => onCompare(version.versionId)}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700"
              >
                Compare
              </button>
              <button
                type="button"
                onClick={() => onRestore(version.versionId)}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-slate-700"
              >
                Restore as draft
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 rounded-[22px] border border-dashed border-slate-300 p-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Compare view
          </p>
          {comparisonVersionId ? (
            <span className="text-xs text-slate-500">{comparisonVersionId}</span>
          ) : null}
        </div>
        <p className="mt-3 text-sm text-slate-700">
          {comparisonDiff?.summary ?? 'Select a version to compare against the current one.'}
        </p>
      </div>
    </SurfacePanel>
  );
}
