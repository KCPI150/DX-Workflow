import type { WorkflowDefinition, WorkflowNode } from '../../domain/models/workflow';
import { formatCompactNumber, formatCurrency } from '../../utils/formatters';
import { SurfacePanel } from '../layout/SurfacePanel';
import { StatusPill } from '../layout/StatusPill';

type DetailPanelProps = {
  workflow: WorkflowDefinition;
  node?: WorkflowNode;
};

export function DetailPanel({ workflow, node }: DetailPanelProps) {
  if (!node) {
    return (
      <SurfacePanel className="h-full">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
          Details
        </p>
        <h3 className="mt-1 text-xl font-semibold text-ink">Select a node</h3>
        <p className="mt-3 text-sm text-slate-600">
          Click a workflow node to inspect metrics and flow context.
        </p>
      </SurfacePanel>
    );
  }

  const inbound = workflow.edges
    .filter((edge) => edge.target === node.id)
    .map((edge) => workflow.nodes.find((candidate) => candidate.id === edge.source)?.label)
    .filter((label): label is string => Boolean(label));
  const outbound = workflow.edges
    .filter((edge) => edge.source === node.id)
    .map((edge) => workflow.nodes.find((candidate) => candidate.id === edge.target)?.label)
    .filter((label): label is string => Boolean(label));
  const hasMetrics = Boolean(node.metrics);
  const isOutcomeNode =
    node.type === 'terminal' &&
    (typeof node.metrics?.processedTodayCount === 'number' ||
      typeof node.metrics?.processedTodayValue === 'number');
  const dataViewHref =
    node.appView || hasMetrics
      ? `/data-placeholder.html?node=${encodeURIComponent(node.id)}`
      : undefined;

  return (
    <SurfacePanel className="h-full">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Details
          </p>
          <h3 className="mt-1 text-2xl font-semibold text-ink">{node.label}</h3>
          {node.subtitle ? (
            <p className="mt-1 text-sm text-slate-500">{node.subtitle}</p>
          ) : null}
        </div>
        <StatusPill
          label={node.visualState ?? 'normal'}
          tone={
            node.visualState === 'critical'
              ? 'critical'
              : node.visualState === 'warning'
                ? 'warning'
                : node.visualState === 'success'
                  ? 'success'
                  : 'active'
          }
        />
      </div>

      {isOutcomeNode ? (
        <div className="mt-4 grid gap-3">
          {[
            {
              label: 'Today',
              count: node.metrics?.processedTodayCount,
              value: node.metrics?.processedTodayValue,
            },
            {
              label: 'This week',
              count: node.metrics?.processedWeekCount,
              value: node.metrics?.processedWeekValue,
            },
            {
              label: 'This month',
              count: node.metrics?.processedMonthCount,
              value: node.metrics?.processedMonthValue,
            },
          ].map((period) => (
            <div
              key={period.label}
              className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 rounded-[22px] bg-slate-100/80 p-4"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {period.label}
                </p>
                <p className="mt-2 text-xs text-slate-500">Processed</p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {formatCompactNumber(period.count)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Value
                </p>
                <p className="mt-2 text-xs text-slate-500">Processed</p>
                <p className="mt-1 text-2xl font-semibold text-ink">
                  {formatCurrency(period.value)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : hasMetrics ? (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-[22px] bg-slate-100/80 p-4">
            <p className="text-xs text-slate-500">Open cases</p>
            <p className="mt-1 text-2xl font-semibold text-ink">
              {formatCompactNumber(node.metrics?.openCases)}
            </p>
          </div>
          <div className="rounded-[22px] bg-slate-100/80 p-4">
            <p className="text-xs text-slate-500">Total value</p>
            <p className="mt-1 text-2xl font-semibold text-ink">
              {formatCurrency(node.metrics?.totalValue)}
            </p>
          </div>
          <div className="rounded-[22px] bg-slate-100/80 p-4">
            <p className="text-xs text-slate-500">Risk</p>
            <p className="mt-1 text-2xl font-semibold text-ink">
              {formatCompactNumber(node.metrics?.highRisk)}
            </p>
          </div>
          <div className="rounded-[22px] bg-slate-100/80 p-4">
            <p className="text-xs text-slate-500">Overdue</p>
            <p className="mt-1 text-2xl font-semibold text-ink">
              {formatCompactNumber(node.metrics?.overdue)}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-4 rounded-[22px] border border-slate-200 bg-white/80 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            Process-only node
          </p>
          <p className="mt-2 text-sm text-slate-600">
            This node is structural workflow logic only and does not carry operational metrics.
          </p>
        </div>
      )}

      {dataViewHref ? (
        <a
          href={dataViewHref}
          className="mt-4 inline-flex w-full items-center justify-center rounded-2xl bg-[var(--color-primary-base)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]"
        >
          Open data view
        </a>
      ) : null}

      <div className="mt-4 grid gap-3">
        <div className="rounded-[22px] border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            From
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {inbound.length ? (
              inbound.map((label) => (
                <span
                  key={label}
                  className="rounded-full bg-slate-100 px-3 py-2 text-xs text-slate-700"
                >
                  {label}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">Entry node</span>
            )}
          </div>
        </div>
        <div className="rounded-[22px] border border-slate-200 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            To
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {outbound.length ? (
              outbound.map((label) => (
                <span
                  key={label}
                  className="rounded-full bg-slate-100 px-3 py-2 text-xs text-slate-700"
                >
                  {label}
                </span>
              ))
            ) : (
              <span className="text-sm text-slate-500">Terminal state</span>
            )}
          </div>
        </div>
      </div>
    </SurfacePanel>
  );
}
