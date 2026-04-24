import { Handle, Position } from '@xyflow/react';
import type { ReactNode } from 'react';
import type { ExecutionStatus } from '../../types/workflow';

interface BaseNodeProps {
  label: string;
  icon: ReactNode;
  accentColor: string;
  bgColor: string;
  borderColor: string;
  showSource?: boolean;
  showTarget?: boolean;
  selected?: boolean;
  validationError?: string;
  executionStatus?: ExecutionStatus;
  onDelete: () => void;
  subtitle?: string;
}

const statusRing: Record<string, string> = {
  running: 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-[#161b27] animate-pulse',
  success: 'ring-2 ring-green-400 ring-offset-1 ring-offset-[#161b27]',
  error: 'ring-2 ring-red-500 ring-offset-1 ring-offset-[#161b27]',
  skipped: 'ring-2 ring-gray-500 ring-offset-1 ring-offset-[#161b27]',
};

export function BaseNode({
  label, icon, accentColor, bgColor, borderColor,
  showSource = true, showTarget = true,
  selected, validationError, executionStatus, onDelete, subtitle,
}: BaseNodeProps) {
  const ringClass = executionStatus && executionStatus !== 'idle' ? statusRing[executionStatus] : '';
  const errBorder = validationError ? 'border-red-500' : borderColor;

  return (
    <div
      className={`relative min-w-[160px] rounded-xl border ${errBorder} ${bgColor} shadow-lg transition-all duration-200 ${ringClass} ${selected ? 'shadow-blue-500/30 shadow-xl' : ''}`}
      style={{ fontFamily: '"DM Sans", sans-serif' }}
    >
      {showTarget && (
        <Handle
          type="target"
          position={Position.Top}
          className="!w-3 !h-3 !border-2 !border-slate-600 !bg-[#0f1117]"
        />
      )}
      <div className={`flex items-center gap-2 px-3 py-2 border-b ${borderColor} rounded-t-xl`} style={{ background: accentColor + '18' }}>
        <span className="text-lg">{icon}</span>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold truncate text-white">{label}</p>
          {subtitle && <p className="text-[10px] text-slate-400 truncate">{subtitle}</p>}
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 text-xs ml-1 transition-opacity"
        >✕</button>
      </div>
      {validationError && (
        <div className="px-3 py-1 text-[10px] text-red-400 bg-red-500/10">⚠ {validationError}</div>
      )}
      {executionStatus && executionStatus !== 'idle' && (
        <div className="px-3 py-1 text-[10px]" style={{ color: executionStatus === 'success' ? '#4ade80' : executionStatus === 'error' ? '#f87171' : executionStatus === 'running' ? '#fbbf24' : '#94a3b8' }}>
          {executionStatus === 'running' ? '⟳ Running...' : executionStatus === 'success' ? '✓ Done' : executionStatus === 'error' ? '✗ Failed' : '— Skipped'}
        </div>
      )}
      {showSource && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="!w-3 !h-3 !border-2 !border-slate-600 !bg-[#0f1117]"
        />
      )}
    </div>
  );
}
