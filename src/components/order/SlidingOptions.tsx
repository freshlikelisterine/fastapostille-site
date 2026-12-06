"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./OrderWizard.module.css";

type Box = { y: number; h: number; jump: boolean } | null;

// a list of radio cards with one highlight that slides to the chosen card.
// cards can differ in height, so the highlight is measured, not computed in css.
export function SlidingOptions({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<Box>(null);

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;

    const measure = (jump: boolean) => {
      const body = list.querySelector<HTMLElement>("input:checked + *");
      if (!body) return setBox(null);
      // position relative to the list, which is the highlight's positioned parent
      const y = body.getBoundingClientRect().top - list.getBoundingClientRect().top;
      setBox((prev) => ({ y, h: body.offsetHeight, jump: jump || prev === null }));
    };

    measure(true);
    const onChange = () => measure(false);
    list.addEventListener("change", onChange);
    const ro = new ResizeObserver(() => measure(true));
    ro.observe(list);
    return () => {
      list.removeEventListener("change", onChange);
      ro.disconnect();
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.options} ${styles.sliding}`} data-chosen={box ? "" : undefined}>
      <span
        className={styles.slider}
        aria-hidden="true"
        data-jump={box?.jump ? "" : undefined}
        style={box ? { transform: `translateY(${box.y}px)`, height: box.h } : undefined}
      />
      {children}
    </div>
  );
}
