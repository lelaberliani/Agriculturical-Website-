
import { formatDate } from "../utils/format";

function getTaskCategory(title = "") {
  const lower = title.toLowerCase();

  if (
    lower.includes("siram") ||
    lower.includes("air") ||
    lower.includes("semprot")
  ) {
    return "water";
  }

  if (
    lower.includes("pupuk") ||
    lower.includes("nutrisi") ||
    lower.includes("kompos")
  ) {
    return "fertilize";
  }

  if (
    lower.includes("media") ||
    lower.includes("tanah") ||
    lower.includes("pot") ||
    lower.includes("tanam")
  ) {
    return "soil";
  }

  if (
    lower.includes("panen") ||
    lower.includes("pangkas") ||
    lower.includes("petik")
  ) {
    return "harvest";
  }

  return "general";
}

function TaskThumbnail({ category, photoUrl }) {
  if (photoUrl) {
    return (
      <div className="task-thumb">
        <img
          src={photoUrl}
          alt=""
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />
      </div>
    );
  }

  const styles = {
    water: { bg: "#e3f1e8", color: "#2f6b3f" },
    fertilize: { bg: "#f4ebd9", color: "#8c6239" },
    soil: { bg: "#efe6da", color: "#7a5436" },
    harvest: { bg: "#fdf0d8", color: "#9a5b13" },
    general: { bg: "#e7f0e2", color: "#2f5d3a" },
  };

  const current = styles[category] || styles.general;

  return (
    <div
      className="task-thumb"
      style={{
        background: current.bg,
        color: current.color,
      }}
      aria-hidden="true"
    >
      {category === "water" && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
        </svg>
      )}

      {category === "fertilize" && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
          <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
        </svg>
      )}

      {category === "soil" && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 20h10" />
          <path d="M8 20l-1-7h10l-1 7" />
          <path d="M12 13V7" />
          <path d="M12 9c-2 0-3.5-1.2-3.5-3 2 0 3.5 1.2 3.5 3z" />
          <path d="M12 8c2 0 3.5-1.2 3.5-3-2 0-3.5 1.2-3.5 3z" />
        </svg>
      )}

      {category === "harvest" && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="6" cy="6" r="3" />
          <circle cx="6" cy="18" r="3" />
          <line x1="20" y1="4" x2="8.12" y2="15.88" />
          <line x1="14.47" y1="14.48" x2="20" y2="20" />
          <line x1="8.12" y1="8.12" x2="12" y2="12" />
        </svg>
      )}

      {category === "general" && (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M7 20h10" />
          <path d="M10 20c5.5-2.5.8-6.4 3-10" />
          <path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" />
          <path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" />
        </svg>
      )}
    </div>
  );
}

export default function TaskItem({
  task,
  onChange,
  overdue = false,
  busy = false,
  showPlant = true,
}) {
  const isDone = task.status === "done";
  const isSkipped = task.status === "skipped";
  const readOnly = !onChange;

  const category = getTaskCategory(task.title);
  const isWater = category === "water";

  const plantName = task.nickname || task.plant_name;

  return (
    <li
      className={`task ${isWater ? "task-water" : ""} ${
        isDone ? "task-done" : ""
      } ${isSkipped ? "task-skipped" : ""}`}
    >
      <button
        type="button"
        className="task-check"
        aria-label={isDone ? "Batalkan selesai" : "Tandai selesai"}
        aria-pressed={isDone}
        disabled={busy || readOnly}
        onClick={() =>
          onChange?.(task.id, isDone ? "pending" : "done")
        }
      >
        {isDone ? "✓" : isSkipped ? "–" : ""}
      </button>

      {showPlant && (
        <TaskThumbnail
          category={category}
          photoUrl={task.photo_url}
        />
      )}

      <div className="task-body">
        <p className="task-title">{task.title}</p>

        <p
          className="small muted"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "0.35rem",
          }}
        >
          {showPlant && plantName && (
            <span>{plantName}</span>
          )}

          {task.phase && (
            <span>
              {showPlant && plantName ? "· " : ""}
              {task.phase}
            </span>
          )}

          {overdue && task.status === "pending" && (
            <span className="badge badge-failed">
              Terlewat ·{" "}
              {formatDate(task.due_date, {
                withYear: false,
              })}
            </span>
          )}

          {isSkipped && (
            <span className="badge badge-muted">
              Dilewati
            </span>
          )}
        </p>

        {task.description && (
          <p
            className="small muted"
            style={{ marginTop: "0.1rem" }}
          >
            {task.description}
          </p>
        )}
      </div>

      {!readOnly && isSkipped && (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={busy}
          onClick={() => onChange(task.id, "pending")}
        >
          Batalkan
        </button>
      )}

      {!readOnly && !isDone && !isSkipped && (
        <button
          type="button"
          className="btn btn-outline btn-sm"
          disabled={busy}
          onClick={() => onChange(task.id, "skipped")}
        >
          Lewati
        </button>
      )}
    </li>
  );
}
