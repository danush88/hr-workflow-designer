import { useRef } from 'react';
import { useWorkflowStore } from '../../store/workflowStore';
import type { Node, Edge } from '@xyflow/react';
import type { WorkflowNodeData } from '../../types/workflow';

export function Toolbar() {
  const { darkMode, toggleDarkMode, toggleSandbox, undo, redo, history, future, exportWorkflow, importWorkflow } = useWorkflowStore();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImport = () => fileRef.current?.click();
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string) as { nodes: Node<WorkflowNodeData>[]; edges: Edge[] };
        importWorkflow(data);
      } catch { alert('Invalid workflow JSON'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const btnCls = "px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5";
  const divider = <div className="w-px h-5 bg-slate-700" />;

  return (
    <div className="flex items-center justify-between px-4 py-2.5 bg-[#161b27] border-b border-slate-800 z-10 flex-shrink-0"
      style={{ fontFamily: '"DM Sans", sans-serif' }}>
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 mr-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-sm font-semibold text-white">HR Workflow Designer</span>
          <span className="text-[10px] text-slate-500 ml-1">Tredence Studio</span>
        </div>
        {divider}
        <button onClick={undo} disabled={!history.length} className={`${btnCls} disabled:opacity-30`} title="Undo (Ctrl+Z)">↩ Undo</button>
        <button onClick={redo} disabled={!future.length} className={`${btnCls} disabled:opacity-30`} title="Redo (Ctrl+Y)">↪ Redo</button>
        {divider}
        <button onClick={exportWorkflow} className={btnCls}>⬇ Export</button>
        <button onClick={handleImport} className={btnCls}>⬆ Import</button>
        <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={onFileChange} />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={toggleSandbox}
          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg transition-colors flex items-center gap-2"
        >
          🧪 Test Workflow
        </button>
        {divider}
        <button onClick={toggleDarkMode} className={btnCls}>
          {darkMode ? '☀ Light' : '🌙 Dark'}
        </button>
      </div>
    </div>
  );
}
