import { useCallback } from 'react';
import type { NodeProps } from '@xyflow/react';
import { useWorkflowStore } from '../../store/workflowStore';
import { BaseNode } from './BaseNode';
import type {
  StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData
} from '../../types/workflow';

type NodeData<T> = T & { validationError?: string; executionStatus?: string };

function useDeleteNode(id: string) {
  const onNodesChange = useWorkflowStore(s => s.onNodesChange);
  const selectedNodeId = useWorkflowStore(s => s.selectedNodeId);
  const setSelectedNode = useWorkflowStore(s => s.setSelectedNode);
  return useCallback(() => {
    onNodesChange([{ type: 'remove', id }]);
    if (selectedNodeId === id) setSelectedNode(null);
  }, [id, onNodesChange, selectedNodeId, setSelectedNode]);
}

export function StartNode({ id, data, selected }: NodeProps) {
  const d = data as NodeData<StartNodeData>;
  const onDelete = useDeleteNode(id);
  return (
    <div className="group">
      <BaseNode label={d.title || 'Start'} icon="▶" accentColor="#22c55e"
        bgColor="bg-[#161b27]" borderColor="border-green-500/40"
        showTarget={false} selected={selected} validationError={d.validationError}
        executionStatus={d.executionStatus as any} onDelete={onDelete} subtitle="Entry Point" />
    </div>
  );
}

export function TaskNode({ id, data, selected }: NodeProps) {
  const d = data as NodeData<TaskNodeData>;
  const onDelete = useDeleteNode(id);
  return (
    <div className="group">
      <BaseNode label={d.title || 'Task'} icon="☑" accentColor="#3b82f6"
        bgColor="bg-[#161b27]" borderColor="border-blue-500/40"
        selected={selected} validationError={d.validationError}
        executionStatus={d.executionStatus as any} onDelete={onDelete}
        subtitle={d.assignee ? `Assignee: ${d.assignee}` : 'Human Task'} />
    </div>
  );
}

export function ApprovalNode({ id, data, selected }: NodeProps) {
  const d = data as NodeData<ApprovalNodeData>;
  const onDelete = useDeleteNode(id);
  return (
    <div className="group">
      <BaseNode label={d.title || 'Approval'} icon="✓✓" accentColor="#f97316"
        bgColor="bg-[#161b27]" borderColor="border-orange-500/40"
        selected={selected} validationError={d.validationError}
        executionStatus={d.executionStatus as any} onDelete={onDelete}
        subtitle={d.approverRole || 'Manager'} />
    </div>
  );
}

export function AutomatedNode({ id, data, selected }: NodeProps) {
  const d = data as NodeData<AutomatedNodeData>;
  const onDelete = useDeleteNode(id);
  return (
    <div className="group">
      <BaseNode label={d.title || 'Automation'} icon="⚡" accentColor="#a855f7"
        bgColor="bg-[#161b27]" borderColor="border-purple-500/40"
        selected={selected} validationError={d.validationError}
        executionStatus={d.executionStatus as any} onDelete={onDelete}
        subtitle={d.actionId || 'System Action'} />
    </div>
  );
}

export function EndNode({ id, data, selected }: NodeProps) {
  const d = data as NodeData<EndNodeData>;
  const onDelete = useDeleteNode(id);
  return (
    <div className="group">
      <BaseNode label={d.endMessage || 'End'} icon="⏹" accentColor="#ef4444"
        bgColor="bg-[#161b27]" borderColor="border-red-500/40"
        showSource={false} selected={selected} validationError={d.validationError}
        executionStatus={d.executionStatus as any} onDelete={onDelete}
        subtitle="Completion" />
    </div>
  );
}

export const nodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};
