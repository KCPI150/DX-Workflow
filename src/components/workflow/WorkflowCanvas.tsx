import { useMemo, type MouseEvent } from 'react';
import {
  Background,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  type Node,
  type EdgeTypes,
  type NodeMouseHandler,
  type NodeTypes,
} from '@xyflow/react';
import type { WorkflowDefinition } from '../../domain/models/workflow';
import { transformWorkflowToFlow } from '../../domain/services/workflowTransformer';
import { SurfacePanel } from '../layout/SurfacePanel';
import { WorkflowEdge } from './WorkflowEdge';
import { WorkflowNodeCard } from './WorkflowNodeCard';

type WorkflowCanvasProps = {
  workflow: WorkflowDefinition;
  highlightedNodeIds: string[];
  onNodeSelect: (nodeId?: string) => void;
  onNodeMove: (nodeId: string, position: { x: number; y: number }) => void;
  onResetLayout: () => void;
  isEditable: boolean;
};

const nodeTypes: NodeTypes = {
  workflowNode: WorkflowNodeCard,
};

const edgeTypes: EdgeTypes = {
  workflowEdge: WorkflowEdge,
};

export function WorkflowCanvas({
  workflow,
  highlightedNodeIds,
  onNodeSelect,
  onNodeMove,
  onResetLayout,
  isEditable,
}: WorkflowCanvasProps) {
  const flow = useMemo(
    () => transformWorkflowToFlow(workflow, highlightedNodeIds),
    [workflow, highlightedNodeIds],
  );

  const handleNodeClick: NodeMouseHandler = (_, node) => {
    onNodeSelect(node.id);
  };

  const handleNodeDragStop = (_: MouseEvent, node: Node) => {
    onNodeMove(node.id, node.position);
  };

  return (
    <SurfacePanel className="flex h-full min-h-[640px] flex-col overflow-hidden bg-[linear-gradient(180deg,rgba(255,255,255,0.98),rgba(247,248,250,0.96))] p-0">
      <div className="flex items-start justify-between gap-4 border-b border-[var(--color-gray-200)] px-6 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-primary-base)]">
            Workflow canvas
          </p>
          <h2 className="mt-1 text-3xl font-semibold text-ink">{workflow.name}</h2>
          <p className="mt-1 max-w-3xl text-sm text-[var(--color-gray-500)]">
            {workflow.description}
          </p>
        </div>
        {isEditable ? (
          <button
            type="button"
            onClick={onResetLayout}
            className="rounded-full border border-[var(--color-gray-200)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-gray-700)] transition hover:border-[var(--color-primary-base)] hover:text-[var(--color-primary-base)]"
          >
            Reset layout
          </button>
        ) : null}
      </div>

      <div className="relative flex-1 overflow-hidden">
        <ReactFlowProvider>
          <ReactFlow
            nodes={flow.nodes}
            edges={flow.edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultViewport={{ x: 28, y: 44, zoom: 0.62 }}
            minZoom={0.5}
            maxZoom={1.4}
            nodesDraggable={isEditable}
            nodesConnectable={false}
            elementsSelectable
            onNodeClick={handleNodeClick}
            onNodeDragStop={handleNodeDragStop}
            onPaneClick={() => onNodeSelect(undefined)}
            proOptions={{ hideAttribution: true }}
            className="workflow-canvas"
          >
            <Background gap={28} size={1} color="rgba(74, 107, 254, 0.08)" />
            <MiniMap
              pannable
              zoomable
              style={{
                background: 'rgba(255,255,255,0.92)',
                borderRadius: 16,
              }}
            />
            <Controls showInteractive={false} />
          </ReactFlow>
        </ReactFlowProvider>
      </div>
    </SurfacePanel>
  );
}
