import styles from "./StepsDiagram.module.css";

export function StepsDiagram({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map((s, i) => (
        <li key={i} className={`${styles.step} ${i === steps.length - 1 ? styles.last : ""}`}>
          <span className={styles.circle} aria-hidden="true" />
          <div>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
