import styles from "./Logo.module.css";

// placeholder mark (option C2): a seal with a rim, an "A" drawn as a forward arrow, its crossbar a dot.
// the same drawing lives in app/icon.svg, app/apple-icon.tsx and the share image
export function Logo() {
  return (
    <span className={styles.logo}>
      <svg className={styles.mark} viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="14.6" fill="none" stroke="var(--accent)" strokeWidth="1.3" />
        <circle cx="16" cy="16" r="11.6" fill="var(--accent)" />
        <path
          d="M11.4 21.2L16 10.4l4.6 10.8"
          fill="none"
          stroke="#fff"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="17.6" r="1.5" fill="#fff" />
      </svg>
      <span className={styles.word}>
        Fast<span>Apostille</span>
      </span>
    </span>
  );
}
