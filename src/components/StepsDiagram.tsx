import type { ReactNode } from "react";
import styles from "./StepsDiagram.module.css";

export type StepIcon = "phone" | "envelope" | "check" | "home";
type Step = { title: string; body: string; icon?: StepIcon; ours?: boolean };

// line drawings on one 24px grid: same 2px stroke as the circle, rounded corners and ends
const icons: Record<StepIcon, ReactNode> = {
  phone: (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
      <path d="M10.5 18h3" />
    </>
  ),
  envelope: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
      <path d="m3.5 7 8.5 6 8.5-6" />
    </>
  ),
  check: (
    <>
      <path d="M14 2.5H7.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7z" />
      <path d="M14 2.5V7h4.5" />
      <path d="m9 14.5 2 2 4-4.5" />
    </>
  ),
  home: (
    <>
      <path d="M3.5 10.5 12 3.5l8.5 7V19a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />
      <path d="M9.5 21v-6h5v6" />
    </>
  ),
};

// a row of steps joined by a line; the circles fill in as the journey moves from the customer to us
export function StepsDiagram({ steps }: { steps: Step[] }) {
  return (
    <div className={styles.wrap}>
      <ol className={styles.steps}>
        {steps.map((s, i) => {
          const last = i === steps.length - 1;
          const tone = last ? styles.done : s.ours ? styles.ours : "";
          return (
            <li key={i} className={`${styles.step} ${last ? styles.last : ""}`}>
              <span className={`${styles.circle} ${tone}`} aria-hidden="true">
                {s.icon && (
                  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {icons[s.icon]}
                  </svg>
                )}
              </span>
              <div className={styles.text}>
                <h3>{s.title}</h3>
                <p className={styles.body}>{s.body}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
