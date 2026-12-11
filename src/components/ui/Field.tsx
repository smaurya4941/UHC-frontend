import { useId, type ComponentProps, type ReactNode } from "react";

const inputBase =
  "block w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/30 min-h-11";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  error?: string;
  hint?: ReactNode;
};

/** Labelled input with accessible error and hint wiring. */
export function Field({ label, error, hint, id, className = "", required, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = [error ? `${inputId}-error` : null, hint ? `${inputId}-hint` : null].filter(Boolean).join(" ");

  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1 block text-sm font-medium text-slate-800">
        {label}
        {required && <span className="text-red-700"> *</span>}
      </label>
      <input
        id={inputId}
        required={required}
        aria-invalid={!!error}
        aria-describedby={describedBy || undefined}
        className={`${inputBase} ${error ? "border-red-600" : "border-slate-300"}`}
        {...props}
      />
      {hint && !error && (
        <p id={`${inputId}-hint`} className="mt-1 text-sm text-slate-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${inputId}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

type SelectFieldProps = ComponentProps<"select"> & { label: string; error?: string };

export function SelectField({ label, error, id, children, className = "", ...props }: SelectFieldProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className={className}>
      <label htmlFor={selectId} className="mb-1 block text-sm font-medium text-slate-800">
        {label}
      </label>
      <select
        id={selectId}
        aria-invalid={!!error}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={`${inputBase} ${error ? "border-red-600" : "border-slate-300"}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

type CheckboxProps = ComponentProps<"input"> & { label: ReactNode; error?: string };

export function Checkbox({ label, error, id, ...props }: CheckboxProps) {
  const autoId = useId();
  const boxId = id ?? autoId;
  return (
    <div>
      <div className="flex items-start gap-2">
        <input
          id={boxId}
          type="checkbox"
          aria-invalid={!!error}
          className="mt-1 h-5 w-5 rounded border-slate-300 text-brand-blue focus:ring-brand-blue"
          {...props}
        />
        <label htmlFor={boxId} className="text-sm text-slate-700">
          {label}
        </label>
      </div>
      {error && <p className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  );
}
