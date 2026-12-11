import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { STATUSES } from '../lib/format';

const EMPTY = { name: '', email: '', phone: '', company: '', service: '', status: 'New', followUpDate: '', notes: '' };

export function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = 'Name is required';
  else if (v.name.length > 120) e.name = 'Keep the name under 120 characters';
  if (v.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) e.email = 'Enter a valid email, like name@company.com';
  if (v.phone && !/^[0-9+()\-.\s]*$/.test(v.phone)) e.phone = 'Use digits, spaces and + ( ) - . only';
  if (v.notes.length > 5000) e.notes = 'Notes can be up to 5000 characters';
  return e;
}

function Field({ label, name, error, hint, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-semibold text-ink">{label}</label>
      {children}
      {error ? <p id={`${name}-err`} className="text-xs font-medium text-rust">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export default function CustomerForm({ initial, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState(() => ({ ...EMPTY, ...Object.fromEntries(Object.entries(initial || {}).map(([k, v]) => [k, v ?? ''])) }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const set = (k) => (e) => {
    const next = { ...values, [k]: e.target.value };
    setValues(next);
    if (touched[k]) setErrors(validate(next));
  };
  const blur = (k) => () => { setTouched((t) => ({ ...t, [k]: true })); setErrors(validate(values)); };
  const inputProps = (k) => ({
    id: k, name: k, value: values[k], onChange: set(k), onBlur: blur(k),
    className: `field ${errors[k] ? 'field-error' : ''}`,
    'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `${k}-err` : undefined,
  });

  async function submit(e) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    setTouched(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, true])));
    if (Object.keys(errs).length) return;
    setBusy(true);
    setFormError('');
    try {
      await onSubmit({
        name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim(),
        company: values.company.trim(), service: values.service.trim(), status: values.status,
        followUpDate: values.followUpDate || null, notes: values.notes,
      });
    } catch (err) {
      if (err.details?.length) setErrors(Object.fromEntries(err.details.filter((d) => d.field).map((d) => [d.field, d.message])));
      setFormError(err.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="panel p-5 sm:p-7">
      {formError && <div className="mb-5 rounded-lg bg-rust-soft px-4 py-3 text-sm font-medium text-rust" role="alert">{formError}</div>}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name *" name="name" error={errors.name}><input {...inputProps('name')} placeholder="ABC Technologies" autoFocus /></Field>
        <Field label="Company" name="company" error={errors.company}><input {...inputProps('company')} placeholder="ABC Technologies Pvt Ltd" /></Field>
        <Field label="Email" name="email" error={errors.email}><input {...inputProps('email')} type="email" placeholder="name@company.com" /></Field>
        <Field label="Phone" name="phone" error={errors.phone}><input {...inputProps('phone')} type="tel" placeholder="+91 98765 43210" /></Field>
        <Field label="Service interested in" name="service" error={errors.service}><input {...inputProps('service')} placeholder="Website redesign" /></Field>
        <Field label="Status" name="status">
          <select {...inputProps('status')}>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
        </Field>
        <Field label="Next follow-up" name="followUpDate" hint="Leave empty if there’s nothing scheduled.">
          <input {...inputProps('followUpDate')} type="date" />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Notes" name="notes" error={errors.notes}>
            <textarea {...inputProps('notes')} rows={5} placeholder="Budget, decision maker, what was discussed…" />
          </Field>
        </div>
      </div>
      <div className="mt-7 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" className="btn-ghost" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{submitLabel}</button>
      </div>
    </form>
  );
}
