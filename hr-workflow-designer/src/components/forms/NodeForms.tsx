import { useState, useEffect } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { mockAutomations } from '../../mocks/handlers';
import { FormField, inputCls, selectCls, KVFields } from './FormField';
import type {
  WorkflowNodeData, StartNodeData, TaskNodeData,
  ApprovalNodeData, AutomatedNodeData, EndNodeData,
} from '../../types/workflow';

function StartForm({ id, data }: { id: string; data: StartNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (patch: Partial<StartNodeData>) => updateNodeData(id, patch);
  return (
    <div className="flex flex-col gap-4">
      <FormField label="Title">
        <input className={inputCls} value={data.title} onChange={e => u({ title: e.target.value })} placeholder="Workflow Start" />
      </FormField>
      <FormField label="Metadata">
        <KVFields fields={data.metadata} onChange={f => u({ metadata: f })} addLabel="+ Add Metadata" />
      </FormField>
    </div>
  );
}

function TaskForm({ id, data }: { id: string; data: TaskNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (patch: Partial<TaskNodeData>) => updateNodeData(id, patch);
  return (
    <div className="flex flex-col gap-4">
      <FormField label="Title *">
        <input className={inputCls} value={data.title} onChange={e => u({ title: e.target.value })} placeholder="Task title" />
      </FormField>
      <FormField label="Description">
        <textarea className={`${inputCls} resize-none h-20`} value={data.description} onChange={e => u({ description: e.target.value })} placeholder="Describe this task..." />
      </FormField>
      <FormField label="Assignee">
        <input className={inputCls} value={data.assignee} onChange={e => u({ assignee: e.target.value })} placeholder="e.g. John Doe" />
      </FormField>
      <FormField label="Due Date">
        <input className={inputCls} type="date" value={data.dueDate} onChange={e => u({ dueDate: e.target.value })} />
      </FormField>
      <FormField label="Custom Fields">
        <KVFields fields={data.customFields} onChange={f => u({ customFields: f })} />
      </FormField>
    </div>
  );
}

function ApprovalForm({ id, data }: { id: string; data: ApprovalNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (patch: Partial<ApprovalNodeData>) => updateNodeData(id, patch);
  return (
    <div className="flex flex-col gap-4">
      <FormField label="Title">
        <input className={inputCls} value={data.title} onChange={e => u({ title: e.target.value })} placeholder="Approval step" />
      </FormField>
      <FormField label="Approver Role">
        <select className={selectCls} value={data.approverRole} onChange={e => u({ approverRole: e.target.value as ApprovalNodeData['approverRole'] })}>
          <option>Manager</option>
          <option>HRBP</option>
          <option>Director</option>
        </select>
      </FormField>
      <FormField label="Auto-Approve Threshold (days)">
        <input className={inputCls} type="number" min={0} value={data.autoApproveThreshold}
          onChange={e => u({ autoApproveThreshold: Number(e.target.value) })} />
      </FormField>
    </div>
  );
}

function AutomatedForm({ id, data }: { id: string; data: AutomatedNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const [actions] = useState(mockAutomations);
  const u = (patch: Partial<AutomatedNodeData>) => updateNodeData(id, patch);

  const selectedAction = actions.find(a => a.id === data.actionId);

  useEffect(() => {
    if (selectedAction) {
      const params: Record<string, string> = {};
      selectedAction.params.forEach(p => { params[p] = data.actionParams[p] || ''; });
      u({ actionParams: params });
    }
  }, [data.actionId]);

  return (
    <div className="flex flex-col gap-4">
      <FormField label="Title">
        <input className={inputCls} value={data.title} onChange={e => u({ title: e.target.value })} placeholder="Automated step" />
      </FormField>
      <FormField label="Action">
        <select className={selectCls} value={data.actionId} onChange={e => u({ actionId: e.target.value })}>
          <option value="">Select an action...</option>
          {actions.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      </FormField>
      {selectedAction && selectedAction.params.length > 0 && (
        <FormField label="Action Parameters">
          <div className="flex flex-col gap-2">
            {selectedAction.params.map(p => (
              <div key={p}>
                <label className="text-xs text-slate-500 capitalize">{p}</label>
                <input
                  className={`${inputCls} mt-1`}
                  placeholder={p}
                  value={data.actionParams[p] || ''}
                  onChange={e => u({ actionParams: { ...data.actionParams, [p]: e.target.value } })}
                />
              </div>
            ))}
          </div>
        </FormField>
      )}
    </div>
  );
}

function EndForm({ id, data }: { id: string; data: EndNodeData }) {
  const { updateNodeData } = useWorkflowStore();
  const u = (patch: Partial<EndNodeData>) => updateNodeData(id, patch);
  return (
    <div className="flex flex-col gap-4">
      <FormField label="End Message">
        <input className={inputCls} value={data.endMessage} onChange={e => u({ endMessage: e.target.value })} placeholder="Workflow completed successfully" />
      </FormField>
      <FormField label="Include Summary">
        <label className="flex items-center gap-3 cursor-pointer">
          <div
            onClick={() => u({ includeSummary: !data.includeSummary })}
            className={`relative w-11 h-6 rounded-full transition-colors ${data.includeSummary ? 'bg-blue-500' : 'bg-slate-700'}`}
          >
            <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${data.includeSummary ? 'left-6' : 'left-1'}`} />
          </div>
          <span className="text-sm text-slate-300">{data.includeSummary ? 'Yes' : 'No'}</span>
        </label>
      </FormField>
    </div>
  );
}

const typeLabels: Record<string, string> = {
  start: '▶  Start Node',
  task: '☑  Task Node',
  approval: '✓✓  Approval Node',
  automated: '⚡  Automated Step',
  end: '⏹  End Node',
};

const typeColors: Record<string, string> = {
  start: 'text-green-400',
  task: 'text-blue-400',
  approval: 'text-orange-400',
  automated: 'text-purple-400',
  end: 'text-red-400',
};

export function NodeConfigPanel() {
  const { selectedNodeId, nodes } = useWorkflowStore();
  const node = nodes.find(n => n.id === selectedNodeId);

  if (!node) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6">
        <div className="text-4xl mb-4">←</div>
        <p className="text-slate-400 text-sm">Select a node on the canvas to configure it</p>
      </div>
    );
  }

  const data = node.data as WorkflowNodeData;

  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-3 border-b border-slate-800">
        <p className={`text-sm font-semibold ${typeColors[data.type]}`}>{typeLabels[data.type]}</p>
        <p className="text-xs text-slate-500 mt-0.5 font-mono">{node.id}</p>
      </div>
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {data.type === 'start' && <StartForm id={node.id} data={data} />}
        {data.type === 'task' && <TaskForm id={node.id} data={data} />}
        {data.type === 'approval' && <ApprovalForm id={node.id} data={data} />}
        {data.type === 'automated' && <AutomatedForm id={node.id} data={data} />}
        {data.type === 'end' && <EndForm id={node.id} data={data} />}
      </div>
    </div>
  );
}
