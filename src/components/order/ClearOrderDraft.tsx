"use client";

import { useEffect } from "react";

/** the order is paid: forget the wizard answers so the next order starts empty */
export function ClearOrderDraft() {
  useEffect(() => {
    try {
      sessionStorage.removeItem("fa-order");
    } catch {}
  }, []);
  return null;
}
