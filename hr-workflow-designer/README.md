# HR Workflow Designer

A visual HR workflow builder built for Tredence Studio's AI Engineering Internship case study.

## Tech Stack

- **React 18 + TypeScript + Vite** — fast development build
- **@xyflow/react (React Flow v12)** — canvas/node engine
- **Zustand** — global state with undo/redo history
- **Tailwind CSS** — utility-first styling
- **Local mock layer** — simulates API calls without a backend

## Getting Started

```bash
npm install
npm run dev
```

Then open http://localhost:5173

## Features

### Canvas
- Drag nodes from the left palette onto the canvas
- Connect nodes by dragging from one handle to another
- Click any node to configure it in the right panel
- Delete nodes/edges with `Backspace` or `Delete`
- Zoom, pan, minimap built-in

### Node Types
| Node | Purpose | Color |
|------|---------|-------|
| Start | Workflow entry | Green |
| Task | Human task step | Blue |
| Approval | Manager/HRBP approval | Orange |
| Automated | System action (email, docs, slack) | Purple |
| End | Workflow completion | Red |

### Node Configuration
- Each node has a typed form in the right panel
- Start: title + key-value metadata pairs
- Task: title, description, assignee, due date, custom fields
- Approval: title, approver role, auto-approve threshold
- Automated: title, action selector (from mock API), dynamic params per action
- End: end message, include summary toggle

### Workflow Testing (Sandbox)
- Click **"Test Workflow"** in the toolbar
- Validates: single start node, end node exists, no disconnected nodes, no cycles
- Shows step-by-step execution log with status badges
- Animated node highlighting during playback

### Toolbar
- **Undo/Redo** (`Ctrl+Z` / `Ctrl+Y`) — 50-step history
- **Export** — downloads `workflow.json`
- **Import** — loads a previously exported workflow JSON
- **Light/Dark mode** toggle

## Architecture

```
src/
  components/
    canvas/       ReactFlow wrapper + drag-drop
    nodes/        Custom node renderers (one per type)
    forms/        Config forms per node type
    sidebar/      Draggable node palette with search
    sandbox/      Simulation panel + execution log
    toolbar/      Top navigation bar
  hooks/
    useSimulate   Runs simulation + animates execution
  store/
    workflowStore Zustand store — nodes, edges, history, UI state
  mocks/
    handlers      Mock automation list + simulate logic
  types/
    workflow      All TypeScript interfaces
```

### Design Decisions

**Zustand over Context**: Zustand provides a flat, subscription-based store without provider nesting. Undo/redo history can be appended to the store cleanly without prop-drilling.

**Local mocks over MSW**: Since this is a prototype, mock data is in-module (`handlers.ts`). The `simulateWorkflow` function does real topological sort + cycle detection — it's not random fake data.

**Custom node components**: Each node type is its own component with `BaseNode` shared. This makes adding a new node type a 3-step process: add a type def, add default data, add a form.

**Form isolation**: Each node form reads/writes directly through `updateNodeData(id, patch)`. No form state lifts up — keeps the right panel decoupled from the canvas.

## What I'd Add with More Time

- **Backend persistence** — FastAPI + PostgreSQL to save/load workflows by ID
- **Real-time collaboration** — WebSocket presence indicators per node
- **Workflow versioning** — git-style version history per workflow
- **Conditional edges** — branch logic based on approval outcomes
- **Node templates** — save a configured node as a reusable template
- **Auto-layout** — proper Sugiyama/ELK layout algorithm
- **E2E tests** — Playwright tests covering drag-drop, connect, simulate

## Known Limitations

- Drag-drop from palette uses `screenToFlowPosition` which requires the ReactFlow instance to be initialized first. If the canvas hasn't mounted fully, the first drop may land at (0,0).
- The simulation randomizes step statuses for demo purposes. In production, this would call a real backend.
- Import validation is minimal — malformed JSON will show an alert but not recover gracefully.
