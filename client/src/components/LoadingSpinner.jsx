// Indikator loading. Wajib ditampilkan setiap kali menunggu AI (README bagian 15).
export default function LoadingSpinner({ label = "Memuat...", fullPage = false }) {
  return (
    <div className={fullPage ? "loading loading-full" : "loading"} role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
