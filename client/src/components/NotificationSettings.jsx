
export default function NotificationSettings({
  enabled,
  saving,
  onToggle,
  error
}) {
  return (
    <section className="notification-settings">

      <div className="notification-settings__header">

        <div className="notification-settings__info">

          <div className="notification-settings__icon">
            <span>✉</span>
          </div>

          <div>
            <h3>Email Reminder</h3>
            <p>
              Receive daily reminders for your plant care tasks.
            </p>
          </div>

        </div>

        <label className="notification-toggle">
          <input
            type="checkbox"
            checked={enabled}
            disabled={saving}
            onChange={(event) =>
              onToggle(event.target.checked)
            }
          />

          <span className="notification-toggle__slider" />
        </label>

      </div>

      <p className="notification-settings__description">
        {enabled
          ? 'Pengingat email aktif. Kamu akan menerima ringkasan tugas setiap hari pukul 08.00 WITA.'
          : 'Pengingat email nonaktif. Aktifkan untuk menerima pengingat perawatan tanaman.'}
      </p>

      {saving && (
        <p className="notification-settings__message">
          Menyimpan pengaturan...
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
