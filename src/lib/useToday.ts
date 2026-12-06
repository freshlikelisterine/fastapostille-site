"use client";
import { useEffect, useState } from "react";

/** today's date, only after hydration (static pages are built on another day) */
export function useToday() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => setToday(new Date()), []);
  return today;
}
