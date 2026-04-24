import { useState } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import { useSimulate } from '../../hooks/useSimulate';
import type { SimulateResult } from '../../types/workflow';

const statusIcon: Record<string, string> = { success: '✅', error: '❌', skipped: '⏭' };
const statusColor: Record<string, string> = {
  success: 'text-green-400',
  error: 'text-red-400',
  skipped: 'text-slate-500',
};

export function SandboxPanel() {
  const { sandboxOpen, toggleSandbox } = useWorkflowStore();
  const { result, loading, runSimulation, reset } = useSimulate();
  const [ran, setRan] = useState(false);

  const handleRun = async () => {
    setRan(true);
    await runSimulation();
  };

  if (!sandboxOpen) return null;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-50 bg-[#161b27] border-t border-slate-700 shadow-2xl"
      style={{ maxHeight: '40vh', fontFamily: '"DM Sans", sans-serif' }}>
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-white">🧪 Workflow Sandbox</span>
          {ran && result && (
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${result.success ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
              {result.success ? 'PASSED' : 'FAILED'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-lg text-xs font-semibold text-white transition-colors"
          >
            {loading ? '⟳ Running...' : '▶ Run Simulation'}
          </button>
          <button onClick={() => { reset(); setRan(false); }} className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors">Reset</button>
          <button onClick={toggleSandbox} className="text-slate-500 hover:text-white ml-2">✕</button>
        </div>
      </div>

      <div className="overflow-y-auto" style={{ maxHeight: 'calc(40vh - 56px)' }}>
        {!ran && !loading && (
          <div className="flex items-center justify-center py-8 text-slate-500 text-sm">
            Click "Run Simulation" to test the workflow
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-8 gap-3 text-yellow-400 text-sm">
            <span className="animate-spin">⟳</span> Simulating workflow steps...
          </div>
        )}

        {ran && result && !loading && (
          <div className="px-4 py-3 flex flex-col gap-2">
            {result.errors.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 mb-2">
                <p className="text-xs font-semibold text-red-400 mb-1">Validation Errors</p>
                {result.errors.map((e, i) => (
                  <p key={i} className="text-xs text-red-300">• {e}</p>
                ))}
              </div>
            )}
            {result.steps.map((step, i) => (
              <div key={i} className="flex items-start gap-3 p-2 rounded-lg bg-[#0f1117] border border-slate-800">
                <span className="text-base mt-0.5">{statusIcon[step.status]}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-semibold ${statusColor[step.status]}`}>{step.nodeTitle}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{step.message}</p>
                </div>
                <span className="text-[10px] text-slate-600 font-mono mt-0.5">Step {i + 1}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
