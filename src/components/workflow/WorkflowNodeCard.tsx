import { Handle, Position, type NodeProps } from '@xyflow/react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { WorkflowNode } from '../../domain/models/workflow';
import { formatCompactNumber, formatCurrency } from '../../utils/formatters';

type WorkflowNodeData = {
  node: WorkflowNode;
  isLive: boolean;
};

const stateTone = {
  normal: 'border-[var(--color-gray-200)] bg-white text-[var(--color-gray-700)]',
  warning:
    'border-[var(--color-warning-base)]/30 bg-[var(--color-warning-bg)] text-[var(--color-gray-700)]',
  critical:
    'border-[var(--color-error-base)]/25 bg-[var(--color-error-bg)] text-[var(--color-gray-700)]',
  blocked:
    'border-[var(--color-gray-200)] bg-[var(--color-gray-100)] text-[var(--color-gray-700)]',
  success:
    'border-[var(--color-success-base)]/25 bg-[var(--color-success-bg)] text-[var(--color-gray-700)]',
};

const nodeTypeTone = {
  state: 'from-white to-[var(--color-gray-50)]',
  decision: 'from-[rgba(74,107,254,0.08)] to-white',
  escalation: 'from-[rgba(239,68,68,0.08)] to-white',
  return: 'from-[rgba(16,185,129,0.08)] to-white',
  terminal: 'from-[rgba(74,107,254,0.06)] to-white',
};

export function WorkflowNodeCard({ data, selected }: NodeProps) {
  const { node, isLive } = data as WorkflowNodeData;
  const tone = stateTone[node.visualState ?? 'normal'];
  const typeTone = nodeTypeTone[node.type];
  const isCircularDecision =
    node.type === 'decision' && node.config?.shape === 'circle';
  const hasMetrics = Boolean(node.metrics);
  const isOutcomeNode =
    node.type === 'terminal' &&
    (typeof node.metrics?.processedTodayCount === 'number' ||
      typeof node.metrics?.processedTodayValue === 'number');
  const metrics = [
    { label: 'Open', value: formatCompactNumber(node.metrics?.openCases) },
    { label: 'Value', value: formatCurrency(node.metrics?.totalValue) },
    { label: 'Risk', value: formatCompactNumber(node.metrics?.highRisk) },
    { label: 'Overdue', value: formatCompactNumber(node.metrics?.overdue) },
  ];

  return (
    <motion.div
      animate={
        isLive
          ? {
              boxShadow: [
                '0 10px 24px -12px rgba(17, 24, 39, 0.18)',
                '0 0 0 6px rgba(74, 107, 254, 0.14)',
                '0 10px 24px -12px rgba(17, 24, 39, 0.18)',
              ],
            }
          : undefined
      }
      transition={{ duration: 0.8 }}
      className={clsx(
        isCircularDecision
          ? 'flex h-[132px] w-[132px] items-center justify-center rounded-full border bg-gradient-to-br p-4 text-center shadow-sm transition'
          : isOutcomeNode
            ? 'w-[264px] min-w-[264px] rounded-2xl border bg-gradient-to-br px-4 py-3 shadow-sm transition'
            : 'min-w-[220px] rounded-2xl border bg-gradient-to-br px-4 py-3 shadow-sm transition',
        tone,
        typeTone,
        selected && 'ring-2 ring-[var(--color-primary-base)]/60 ring-offset-2',
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-3 !w-3 !border-2 !border-white !bg-[var(--color-primary-base)]"
      />
      {isCircularDecision ? (
        <div className="flex flex-col items-center justify-center">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--color-gray-500)]">
            Outcome
          </p>
          <h3 className="mt-1 text-base font-semibold leading-tight text-[var(--color-gray-900)]">
            {node.label}
          </h3>
          <p className="mt-1 text-[11px] text-[var(--color-gray-500)]">
            {node.subtitle ?? '3-way closure gateway'}
          </p>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                {node.type}
              </p>
              <h3
                className={clsx(
                  'mt-1 font-semibold',
                  isOutcomeNode ? 'text-[17px] leading-tight' : 'text-lg',
                )}
              >
                {node.label}
              </h3>
              <p className="text-xs text-slate-500">
                {node.subtitle ?? 'Operational step'}
              </p>
            </div>
            <span className="rounded-full border border-[var(--color-gray-200)] bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--color-gray-500)]">
              {node.visualState ?? 'normal'}
            </span>
          </div>

          {node.type === 'decision' ? (
            <div className="rounded-2xl border border-[var(--color-primary-base)]/15 bg-white/90 p-3 text-sm text-[var(--color-gray-700)]">
              Branches route work by policy threshold and case profile.
            </div>
          ) : isOutcomeNode ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-2xl border border-[var(--color-gray-200)] bg-white/95 p-2">
                <p className="text-xs text-[var(--color-gray-500)]">Today</p>
                <p className="text-sm font-semibold">
                  {formatCompactNumber(node.metrics?.processedTodayCount)}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--color-gray-200)] bg-white/95 p-2">
                <p className="text-xs text-[var(--color-gray-500)]">Today $</p>
                <p className="text-sm font-semibold">
                  {formatCurrency(node.metrics?.processedTodayValue)}
                </p>
              </div>
            </div>
          ) : !hasMetrics ? (
            <div className="rounded-2xl border border-[var(--color-gray-200)] bg-white/90 p-3 text-sm text-[var(--color-gray-700)]">
              Terminal outcome. No operational metrics are tracked here.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              {metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-[var(--color-gray-200)] bg-white/95 p-2"
                >
                  <p className="text-xs text-[var(--color-gray-500)]">
                    {metric.label}
                  </p>
                  <p className="text-sm font-semibold">{metric.value}</p>
                </div>
              ))}
            </div>
          )}

        </>
      )}
      <Handle
        type="source"
        position={Position.Right}
        className="!h-3 !w-3 !border-2 !border-white !bg-[var(--color-primary-base)]"
      />
    </motion.div>
  );
}
