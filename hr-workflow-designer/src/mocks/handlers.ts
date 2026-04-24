import type { AutomationAction, SimulateResult, SimulateStep } from '../types/workflow';
import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';

export const mockAutomations: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'slack_notify', label: 'Slack Notification', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create JIRA Ticket', params: ['project', 'summary', 'assignee'] },
  { id: 'update_hris', label: 'Update HRIS Record', params: ['employee_id', 'field', 'value'] },
];

function topologicalSort(nodes: Node<WorkflowNodeData>[], edges: Edge[]): string[] {
  const adjList: Record<string, string[]> = {};
  const inDegree: Record<string, number> = {};
  nodes.forEach(n => { adjList[n.id] = []; inDegree[n.id] = 0; });
  edges.forEach(e => {
    if (adjList[e.source]) adjList[e.source].push(e.target);
    inDegree[e.target] = (inDegree[e.target] || 0) + 1;
  });
  const queue = nodes.filter(n => inDegree[n.id] === 0).map(n => n.id);
  const result: string[] = [];
  while (queue.length) {
    const curr = queue.shift()!;
    result.push(curr);
    for (const next of adjList[curr]) {
      inDegree[next]--;
      if (inDegree[next] === 0) queue.push(next);
    }
  }
  return result;
}

export function simulateWorkflow(
  nodes: Node<WorkflowNodeData>[],
  edges: Edge[]
): SimulateResult {
  const errors: string[] = [];
  const startNodes = nodes.filter(n => n.data.type === 'start');
  const endNodes = nodes.filter(n => n.data.type === 'end');

  if (startNodes.length === 0) errors.push('Workflow must have exactly one Start node.');
  if (startNodes.length > 1) errors.push('Only one Start node is allowed.');
  if (endNodes.length === 0) errors.push('Workflow must have at least one End node.');

  const connectedNodeIds = new Set<string>();
  edges.forEach(e => { connectedNodeIds.add(e.source); connectedNodeIds.add(e.target); });
  nodes.forEach(n => {
    if (n.data.type !== 'start' && n.data.type !== 'end' && !connectedNodeIds.has(n.id)) {
      errors.push(`Node "${(n.data as { title?: string }).title || n.id}" is disconnected.`);
    }
  });

  const sorted = topologicalSort(nodes, edges);
  if (sorted.length < nodes.length) errors.push('Workflow contains a cycle.');

  if (errors.length > 0) return { success: false, steps: [], errors };

  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const steps: SimulateStep[] = sorted.map(id => {
    const node = nodeMap.get(id)!;
    const data = node.data;
    const title = (data as { title?: string; endMessage?: string }).title
      || (data as { endMessage?: string }).endMessage
      || id;
    const statuses: Array<'success' | 'skipped' | 'error'> = ['success', 'success', 'success', 'skipped'];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const messages: Record<string, string> = {
      start: 'Workflow initiated successfully.',
      task: `Task "${title}" assigned and pending completion.`,
      approval: `Approval request sent to ${(data as { approverRole?: string }).approverRole || 'Manager'}.`,
      automated: `Automation "${title}" executed.`,
      end: 'Workflow completed.',
    };
    return { nodeId: id, nodeTitle: title, status, message: messages[data.type] || 'Processed.' };
  });

  return { success: true, steps, errors: [] };
}
