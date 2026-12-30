interface NumberFieldProps {
  label: string;
  max: number;
  value: string;
  showError: boolean;
  onChange: (value: string) => void;
}

const NumberField = ({ label, max, value, showError, onChange }: NumberFieldProps) => (
  <label className="field">
    <span className="field__label">{label}</span>
    <input
      type="number"
      required
      inputMode="numeric"
      min={1}
      max={max}
      value={value}
      aria-invalid={showError}
      onChange={e => onChange(e.target.value)}
    />
    <span className="field__hint" role={showError ? 'alert' : undefined}>
      {showError ? `Scrie un număr între 1 și ${max}` : `Între 1 și ${max}`}
    </span>
  </label>
);

export default NumberField;
