import { useId, useState } from "react";
import { FiChevronDown, FiPlus, FiTrash2 } from "react-icons/fi";

const control = "admin-input w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function Field({ label, value, onChange, multiline = false, type = "text", readOnly = false, hint, maxLength }) {
  const props = { value: value ?? "", onChange: (event) => onChange?.(event.target.value), readOnly, maxLength };
  return (
    <label className="block min-w-0 space-y-1.5">
      <span className="block text-sm font-medium text-foreground">{label}</span>
      {multiline ? <textarea {...props} rows={4} className={control} />
        : <input {...props} type={type} className={control} />}
      {hint && <span className="block text-sm text-muted">{hint}</span>}
    </label>
  );
}

export function RecordFields({ record, fields, onChange }) {
  return fields.map(({ name, label, ...options }) => (
    <Field key={name} label={label} value={record[name]}
      onChange={(value) => onChange({ ...record, [name]: value })} {...options} />
  ));
}

export function Records({ title, rows, fields, onChange, create, children }) {
  const group = useId();
  const [open, setOpen] = useState(undefined);
  const active = open === null || rows.some(({ id }) => id === open) ? open : rows[0]?.id;
  const update = (id, next) => onChange(rows.map((row) => row.id === id ? next : row));
  return (
    <section className="cms-records">
      <div className="cms-list-head">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {create && <button type="button" className="admin-button" onClick={() => {
          const next = create();
          setOpen(next.id);
          onChange([next, ...rows]);
        }}><FiPlus aria-hidden="true" />Tambah</button>}
      </div>
      {rows.length === 0 && <p className="cms-empty">Belum ada item.</p>}
      {rows.map((row, index) => (
        <div key={row.id} className="cms-project-group">
          <button type="button" className="cms-record-toggle" aria-expanded={active === row.id} aria-controls={`${group}-${index}`}
            onClick={() => setOpen(active === row.id ? null : row.id)}>
            {row.title || row.name || row.institution || `Item ${index + 1}`}<FiChevronDown aria-hidden="true" />
          </button>
          <div id={`${group}-${index}`} hidden={active !== row.id}>
            {active === row.id && <div className="cms-project-group-body">
              <div className="cms-project-form-grid">
                <RecordFields record={row} fields={fields} onChange={(next) => update(row.id, next)} />
              </div>
              <div className="flex gap-2">
                {[-1,1].map(step=><button type="button" key={step} className="admin-button" disabled={!rows[index+step]} onClick={()=>{
                  const next=rows.slice();
                  next.splice(index+step,0,...next.splice(index,1));
                  onChange(next);
                }}>{step<0?"Geser naik":"Geser turun"}</button>)}
              </div>
              {children?.(row, (next) => update(row.id, next))}
              {create && <button type="button" className="admin-button cms-danger"
                aria-label={`Hapus ${row.title || row.name || `item ${index + 1}`} dari draf`}
                onClick={() => onChange(rows.filter((entry) => entry.id !== row.id))}><FiTrash2 aria-hidden="true" />Hapus dari draf</button>}
            </div>}
          </div>
        </div>
      ))}
    </section>
  );
}
