interface CheckboxRowProps {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

export function CheckboxRow({ label, hint, checked, onChange }: CheckboxRowProps) {
  return (
    <label className="flex items-start gap-3 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-1 h-4 w-4 rounded border-slate-300 text-brand-500 focus:ring-brand-500"
      />
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && (
          <div className="text-xs text-slate-500 dark:text-slate-400">{hint}</div>
        )}
      </div>
    </label>
  );
}
