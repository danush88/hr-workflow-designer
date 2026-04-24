import { useState, useCallback } from 'react';
import { useWorkflowStore } from '../store/workflowStore';
import { simulateWorkflow } from '../mocks/handlers';
import type { SimulateResult } from '../types/workflow';

export function useSimulate() {
  const [result, setResult] = useState<SimulateResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { nodes, edges, setNodeExecutionStatus, clearExecutionStatus } = useWorkflowStore();

  const runSimulation = useCallback(async () => {
    setLoading(true);
    clearExecutionStatus();
    await new Promise(r => setTimeout(r, 400));

    const res = simulateWorkflow(nodes, edges);
    setResult(res);

    if (res.success) {
      for (let i = 0; i < res.steps.length; i++) {
        const step = res.steps[i];
        setNodeExecutionStatus(step.nodeId, 'running');
        await new Promise(r => setTimeout(r, 400));
        setNodeExecutionStatus(step.nodeId, step.status);
        await new Promise(r => setTimeout(r, 200));
      }
    }

    setLoading(false);
    return res;
  }, [nodes, edges, setNodeExecutionStatus, clearExecutionStatus]);

  const reset = useCallback(() => {
    setResult(null);
    clearExecutionStatus();
  }, [clearExecutionStatus]);

  return { result, loading, runSimulation, reset };
}
