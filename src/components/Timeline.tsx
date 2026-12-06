import styles from "./Timeline.module.css";

export type TimelineStep = {
  title: string;
  state: "done" | "current" | "upcoming";
  stateLabel: string;
  date?: string;
  note?: string;
};

// the empty/filled circle diagram from the presale documents, as an ordered list
export function Timeline({ steps, compact = false }: { steps: TimelineStep[]; compact?: boolean }) {
  return (
    <ol className={`${styles.timeline} ${compact ? styles.compact : ""}`}>
      {steps.map((s, i) => (
        <li key={i} className={styles[s.state]} aria-current={s.state === "current" ? "step" : undefined}>
          <span className={styles.marker} aria-hidden="true" />
          <div className={styles.body}>
            <div className={styles.head}>
              <span className={styles.title}>{s.title}</span>
              <span className="visually-hidden">: {s.stateLabel}</span>
              {s.date && <span className={styles.date}>{s.date}</span>}
            </div>
            {s.note && !compact && <p className={styles.note}>{s.note}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
