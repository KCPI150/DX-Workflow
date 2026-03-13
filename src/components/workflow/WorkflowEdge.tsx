import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  type EdgeProps,
} from '@xyflow/react';
import clsx from 'clsx';
import type { WorkflowEdge as WorkflowEdgeModel } from '../../domain/models/workflow';

const edgeTone = {
  normal: {
    stroke: '#455468',
    dasharray: undefined,
  },
  conditional: {
    stroke: '#d97706',
    dasharray: '7 4',
  },
  escalation: {
    stroke: '#b64634',
    dasharray: undefined,
  },
  return: {
    stroke: '#2563eb',
    dasharray: '10 5',
  },
};

export function WorkflowEdge(props: EdgeProps) {
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    targetX: props.targetX,
    targetY: props.targetY,
    sourcePosition: props.sourcePosition,
    targetPosition: props.targetPosition,
    borderRadius: 24,
  });
  const edge = props.data as WorkflowEdgeModel | undefined;
  const tone = edgeTone[edge?.kind ?? 'normal'];

  return (
    <>
      <BaseEdge
        path={path}
        style={{
          stroke: tone.stroke,
          strokeWidth: props.animated ? 2.8 : 2.2,
          strokeDasharray: tone.dasharray,
          opacity: props.selected ? 1 : 0.84,
        }}
      />
      {props.label ? (
        <EdgeLabelRenderer>
          <div
            className={clsx(
              'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm',
            )}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            }}
          >
            {props.label}
          </div>
        </EdgeLabelRenderer>
      ) : null}
    </>
  );
}
