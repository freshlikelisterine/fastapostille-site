import { getTranslations } from "next-intl/server";
import styles from "./TrackScene.module.css";

// product scene for the home page: a miniature of the real order page
// and the email that arrives at each step. decorative, so hidden from screen readers.
export async function TrackScene() {
  const t = await getTranslations("home.trackScene");
  const steps = [
    { key: "s1", state: "done", date: t("d1") },
    { key: "s2", state: "done", date: t("d2") },
    { key: "s3", state: "current", date: t("d3") },
    { key: "s4", state: "upcoming" },
    { key: "s5", state: "upcoming" },
    { key: "s6", state: "upcoming" },
  ] as const;

  return (
    <div className={styles.scene} aria-hidden="true">
      <div className={styles.card}>
        <div className={styles.cardHead}>
          <span className={styles.order}>{t("order")}</span>
        </div>

        <div className={styles.now}>
          <span className={styles.nowLabel}>{t("now")}</span>
          <span className={styles.nowTitle}>{t("nowTitle")}</span>
          <span className={styles.nowNext}>{t("nowNext")}</span>
        </div>

        <ol className={styles.progress}>
          {steps.map((s) => (
            <li key={s.key} className={styles[s.state]}>
              <span className={styles.dot} />
              <span className={styles.label}>{t(s.key)}</span>
              <span className={styles.date}>{"date" in s ? s.date : "\u00a0"}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className={styles.notif}>
        <span className={styles.notifIcon}>
          <svg viewBox="0 0 34 20" width="22" height="13">
            <circle cx="10" cy="10" r="7.5" fill="none" stroke="#fff" strokeWidth="2" />
            <circle cx="24" cy="10" r="8.5" fill="#fff" />
          </svg>
        </span>
        <span className={styles.notifText}>
          <span className={styles.notifMeta}>
            {t("notifFrom")} · {t("notifTime")}
          </span>
          <strong>{t("notifTitle")}</strong>
          <span>{t("notifBody")}</span>
        </span>
      </div>

    </div>
  );
}
