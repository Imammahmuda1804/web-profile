const control = "admin-input w-full min-w-0 rounded-lg border border-border bg-background px-3 py-2.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

export function Field({ label, value, onChange, multiline = false, type = "text", readOnly = false, hint }) {
  const props = { value: value ?? "", onChange: (event) => onChange?.(event.target.value), readOnly };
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
  const update = (id, next) => onChange(rows.map((row) => row.id === id ? next : row));
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {create && <button type="button" className="admin-button" onClick={() => onChange([...rows, create()])}>Tambah</button>}
      </div>
      {rows.length === 0 && <p className="text-sm text-muted">Belum ada item.</p>}
      {rows.map((row, index) => (
        <fieldset key={row.id} className="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
          <legend className="px-2 text-sm font-semibold">{row.title || row.name || row.institution || `Item ${index + 1}`}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <RecordFields record={row} fields={fields} onChange={(next) => update(row.id, next)} />
          </div>
          {children?.(row, (next) => update(row.id, next))}
          {create && <button type="button" className="admin-button text-red-400"
            aria-label={`Hapus ${row.title || row.name || `item ${index + 1}`}`}
            onClick={() => onChange(rows.filter((entry) => entry.id !== row.id))}>Hapus dari draf</button>}
        </fieldset>
      ))}
    </section>
  );
}
