// Label + input + pesan error, supaya semua form terlihat seragam.
// Pemakaian:
//   <FormField label="Email" error={errors.email}>
//     <input type="email" ... />
//   </FormField>
export default function FormField({ label, hint, error, children }) {
  return (
    <label className={error ? "field field-invalid" : "field"}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}
