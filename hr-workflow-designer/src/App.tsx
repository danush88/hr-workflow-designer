import { useEffect } from 'react';
import { useWorkflowStore } from './store/workflowStore';
import { Toolbar } from './components/toolbar/Toolbar';
import { NodePalette } from './components/sidebar/NodePalette';
import { Canvas } from './components/canvas/Canvas';
import { NodeConfigPanel } from './components/forms/NodeForms';
import { SandboxPanel } from './components/sandbox/SandboxPanel';

export default function App() {
  const { darkMode, undo, redo } = useWorkflowStore();

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [darkMode]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0f1117]" style={{ fontFamily: '"DM Sans", sans-serif' }}>
      <Toolbar />
      <div className="flex flex-1 min-h-0 relative">
        {/* Left: Node Palette */}
        <div className="w-52 flex-shrink-0">
          <NodePalette />
        </div>

        {/* Center: Canvas */}
        <div className="flex-1 relative min-w-0">
          <Canvas />
          <SandboxPanel />
        </div>

        {/* Right: Config Panel */}
        <div className="w-72 flex-shrink-0 bg-[#161b27] border-l border-slate-800 overflow-hidden">
          <NodeConfigPanel />
        </div>
      </div>
    </div>
  );
}
