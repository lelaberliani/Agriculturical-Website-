// Pesan error dengan tombol "Coba lagi" opsional (Flow 3: frontend menampilkan pesan gagal).
export default function ErrorMessage({ error, onRetry }) {
  if (!error) return null;
  const message = typeof error === "string" ? error : error.message;
  const isTodo = error?.code === "NOT_IMPLEMENTED";

  return (
    <div className={isTodo ? "alert alert-todo" : "alert alert-error"} role="alert">
      <span>
        {isTodo && <strong>TODO · </strong>}
        {message}
      </span>
      {onRetry && (
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
          Coba lagi
        </button>
      )}
    </div>
  );
}
