import { useState } from 'react';
import type { DragEvent } from 'react';

const nodeDefinitions = [
  { type: 'start', label: 'Start', icon: '▶', desc: 'Workflow entry point', color: 'border-green-500/40 hover:border-green-400', accent: '#22c55e' },
  { type: 'task', label: 'Task', icon: '☑', desc: 'Human task step', color: 'border-blue-500/40 hover:border-blue-400', accent: '#3b82f6' },
  { type: 'approval', label: 'Approval', icon: '✓✓', desc: 'Manager approval', color: 'border-orange-500/40 hover:border-orange-400', accent: '#f97316' },
  { type: 'automated', label: 'Automated', icon: '⚡', desc: 'System-triggered action', color: 'border-purple-500/40 hover:border-purple-400', accent: '#a855f7' },
  { type: 'end', label: 'End', icon: '⏹', desc: 'Workflow completion', color: 'border-red-500/40 hover:border-red-400', accent: '#ef4444' },
];

export function NodePalette() {
  const [search, setSearch] = useState('');

  const filtered = nodeDefinitions.filter(n =>
    n.label.toLowerCase().includes(search.toLowerCase()) ||
    n.desc.toLowerCase().includes(search.toLowerCase())
  );

  const onDragStart = (e: DragEvent<HTMLDivElement>, type: string) => {
    e.dataTransfer.setData('nodeType', type);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="flex flex-col h-full bg-[#161b27] border-r border-slate-800">
      <div className="p-4 border-b border-slate-800">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Node Palette</p>
        <input
          className="w-full bg-[#0f1117] border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          placeholder="Search nodes..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2">
        {filtered.map(n => (
          <div
            key={n.type}
            draggable
            onDragStart={e => onDragStart(e, n.type)}
            className={`flex items-center gap-3 px-3 py-3 rounded-xl border ${n.color} bg-[#0f1117] cursor-grab active:cursor-grabbing transition-all duration-150 hover:bg-slate-800/50 select-none`}
          >
            <span className="text-xl" style={{ color: n.accent }}>{n.icon}</span>
            <div>
              <p className="text-sm font-medium text-white">{n.label}</p>
              <p className="text-[10px] text-slate-500">{n.desc}</p>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-xs text-slate-500 text-center mt-4">No nodes match "{search}"</p>
        )}
      </div>
      <div className="p-3 border-t border-slate-800 text-[10px] text-slate-600 text-center">
        Drag nodes onto the canvas
      </div>
    </div>
  );
}
