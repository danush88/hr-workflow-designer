import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  type Node,
  type Edge,
  type NodeChange,
  type EdgeChange,
  type Connection,
} from '@xyflow/react';
import type { WorkflowNodeData } from '../types/workflow';

type WorkflowNode = Node<WorkflowNodeData>;

interface HistoryEntry { nodes: WorkflowNode[]; edges: Edge[]; }

interface WorkflowStore {
  nodes: WorkflowNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  darkMode: boolean;
  sandboxOpen: boolean;
  history: HistoryEntry[];
  future: HistoryEntry[];

  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: WorkflowNode) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  setSelectedNode: (id: string | null) => void;
  toggleDarkMode: () => void;
  toggleSandbox: () => void;
  setNodeExecutionStatus: (id: string, status: WorkflowNodeData['executionStatus']) => void;
  clearExecutionStatus: () => void;
  undo: () => void;
  redo: () => void;
  exportWorkflow: () => void;
  importWorkflow: (data: { nodes: WorkflowNode[]; edges: Edge[] }) => void;
}

const pushHistory = (
  state: WorkflowStore,
  nodes: WorkflowNode[],
  edges: Edge[]
): Partial<WorkflowStore> => ({
  history: [...state.history.slice(-49), { nodes: state.nodes, edges: state.edges }],
  future: [],
  nodes,
  edges,
});

export const useWorkflowStore = create<WorkflowStore>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  darkMode: true,
  sandboxOpen: false,
  history: [],
  future: [],

  onNodesChange: (changes) => {
    set((state) => ({ nodes: applyNodeChanges(changes, state.nodes) as WorkflowNode[] }));
  },

  onEdgesChange: (changes) => {
    set((state) => ({ edges: applyEdgeChanges(changes, state.edges) }));
  },

  onConnect: (connection) => {
    const { nodes, edges } = get();
    const sourceNode = nodes.find(n => n.id === connection.source);
    const targetNode = nodes.find(n => n.id === connection.target);
    if (!sourceNode || !targetNode) return;
    if (sourceNode.data.type === 'end') return;
    if (targetNode.data.type === 'start') return;
    const newEdge: Edge = {
      ...connection,
      id: `e-${connection.source}-${connection.target}-${Date.now()}`,
      animated: true,
      style: { stroke: '#3b82f6', strokeWidth: 2 },
    };
    const newEdges = addEdge(newEdge, edges);
    set(state => ({ ...pushHistory(state, state.nodes, newEdges), edges: newEdges }));
  },

  addNode: (node) => {
    set(state => {
      const newNodes = [...state.nodes, node];
      return { ...pushHistory(state, newNodes, state.edges), nodes: newNodes };
    });
  },

  updateNodeData: (id, data) => {
    set(state => ({
      nodes: state.nodes.map(n =>
        n.id === id ? { ...n, data: { ...n.data, ...data } as WorkflowNodeData } : n
      ),
    }));
  },

  setSelectedNode: (id) => set({ selectedNodeId: id }),
  toggleDarkMode: () => set(s => ({ darkMode: !s.darkMode })),
  toggleSandbox: () => set(s => ({ sandboxOpen: !s.sandboxOpen })),

  setNodeExecutionStatus: (id, status) => {
    set(state => ({
      nodes: state.nodes.map(n =>
        n.id === id ? { ...n, data: { ...n.data, executionStatus: status } as WorkflowNodeData } : n
      ),
    }));
  },

  clearExecutionStatus: () => {
    set(state => ({
      nodes: state.nodes.map(n => ({
        ...n,
        data: { ...n.data, executionStatus: 'idle' } as WorkflowNodeData,
      })),
    }));
  },

  undo: () => {
    const { history, nodes, edges } = get();
    if (!history.length) return;
    const prev = history[history.length - 1];
    set(state => ({
      nodes: prev.nodes,
      edges: prev.edges,
      history: state.history.slice(0, -1),
      future: [{ nodes, edges }, ...state.future.slice(0, 49)],
    }));
  },

  redo: () => {
    const { future, nodes, edges } = get();
    if (!future.length) return;
    const next = future[0];
    set(state => ({
      nodes: next.nodes,
      edges: next.edges,
      future: state.future.slice(1),
      history: [...state.history, { nodes, edges }],
    }));
  },

  exportWorkflow: () => {
    const { nodes, edges } = get();
    const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'workflow.json'; a.click();
    URL.revokeObjectURL(url);
  },

  importWorkflow: (data) => {
    set({ nodes: data.nodes, edges: data.edges, selectedNodeId: null });
  },
}));
