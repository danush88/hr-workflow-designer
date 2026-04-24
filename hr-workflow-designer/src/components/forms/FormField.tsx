import type { ReactNode } from 'react';

export function FormField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">{label}</label>
      {children}
    </div>
  );
}

export const inputCls = "bg-[#0f1117] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors w-full";
export const selectCls = `${inputCls} cursor-pointer`;

export function KVFields({
  fields,
  onChange,
  addLabel = '+ Add Field',
}: {
  fields: { key: string; value: string }[];
  onChange: (fields: { key: string; value: string }[]) => void;
  addLabel?: string;
}) {
  const update = (i: number, k: 'key' | 'value', v: string) => {
    const next = [...fields];
    next[i] = { ...next[i], [k]: v };
    onChange(next);
  };
  const remove = (i: number) => onChange(fields.filter((_, idx) => idx !== i));
  const add = () => onChange([...fields, { key: '', value: '' }]);

  return (
    <div className="flex flex-col gap-2">
      {fields.map((f, i) => (
        <div key={i} className="flex gap-2 items-center">
          <input
            className="flex-1 bg-[#0f1117] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
            placeholder="Key"
            value={f.key}
            onChange={e => update(i, 'key', e.target.value)}
          />
          <input
            className="flex-1 bg-[#0f1117] border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
            placeholder="Value"
            value={f.value}
            onChange={e => update(i, 'value', e.target.value)}
          />
          <button onClick={() => remove(i)} className="text-slate-500 hover:text-red-400 text-xs">✕</button>
        </div>
      ))}
      <button onClick={add} className="text-xs text-blue-400 hover:text-blue-300 text-left">{addLabel}</button>
    </div>
  );
}
