
export default function NotificationSettings({
  enabled,
  loading = false,
  saving,
  onToggle,
  error,
  message,
}) {
  return (
    <section className="notification-settings">
      <div className="notification-settings__header">
        <div className="notification-settings__info">
          <div className="notification-settings__icon" aria-hidden="true">
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="5" width="20" height="14" rx="3" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              <path
                d="M17 4c1.5-1.5 3.5-1.5 4.5-.5 1 1 1 3-.5 4.5-1.5 1.5-3.5 1.5-4.5.5-1-1-1-3 .5-4.5Z"
                fill="var(--green-100)"
              />
            </svg>
          </div>

          <div>
            <h3>Pengingat email</h3>
            <p>
              Dapatkan jadwal perawatan tanaman setiap pagi melalui email.
            </p>

            <span
              className="notification-settings__description"
              style={
                !enabled && !loading
                  ? {
                      background: "var(--cream-100)",
                      color: "var(--text-muted)",
                    }
                  : undefined
              }
            >
              {loading
                ? "Memuat pengaturan..."
                : enabled
                  ? "Aktif · Setiap hari pukul 08.00 WITA"
                  : "Nonaktif · Belum ada pengingat"}
            </span>
          </div>
        </div>

        <label
          className="notification-toggle"
          aria-label="Aktifkan atau nonaktifkan pengingat email"
        >
          <input
            type="checkbox"
            checked={enabled}
            disabled={saving || loading}
            onChange={(event) => onToggle(event.target.checked)}
          />
          <span className="notification-toggle__slider" />
        </label>
      </div>

      {saving && (
        <p className="notification-settings__message muted">
          Menyimpan perubahan...
        </p>
      )}

      {!saving && message && !error && (
        <p className="notification-settings__message notification-settings__success">
          {message}
        </p>
      )}

      {error && (
        <p className="notification-settings__message notification-settings__error">
          {error}
        </p>
      )}
    </section>
  );
}
