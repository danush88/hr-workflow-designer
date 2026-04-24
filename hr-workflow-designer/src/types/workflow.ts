export type NodeType = 'start' | 'task' | 'approval' | 'automated' | 'end';

export interface MetaField { key: string; value: string; }

export type ExecutionStatus = 'idle' | 'running' | 'success' | 'error' | 'skipped';

export interface StartNodeData {
  type: 'start';
  title: string;
  metadata: MetaField[];
  validationError?: string;
  executionStatus?: ExecutionStatus;
}

export interface TaskNodeData {
  type: 'task';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: MetaField[];
  validationError?: string;
  executionStatus?: ExecutionStatus;
}

export interface ApprovalNodeData {
  type: 'approval';
  title: string;
  approverRole: 'Manager' | 'HRBP' | 'Director';
  autoApproveThreshold: number;
  validationError?: string;
  executionStatus?: ExecutionStatus;
}

export interface AutomatedNodeData {
  type: 'automated';
  title: string;
  actionId: string;
  actionParams: Record<string, string>;
  validationError?: string;
  executionStatus?: ExecutionStatus;
}

export interface EndNodeData {
  type: 'end';
  endMessage: string;
  includeSummary: boolean;
  validationError?: string;
  executionStatus?: ExecutionStatus;
}

export type WorkflowNodeData =
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData;

export interface AutomationAction {
  id: string;
  label: string;
  params: string[];
}

export interface SimulateStep {
  nodeId: string;
  nodeTitle: string;
  status: 'success' | 'skipped' | 'error';
  message: string;
}

export interface SimulateResult {
  success: boolean;
  steps: SimulateStep[];
  errors: string[];
}
