// the steps an order goes through after payment, and the return tracking links.
// shared by the admin, the tracking page and the status emails
import type { ReturnId } from "@/data/settings";

export const flow = ["paid", "arrived", "submitted", "issued", "sent", "delivered"] as const;
export type FlowStatus = (typeof flow)[number];

export function nextStatus(status: string): FlowStatus | null {
  const i = flow.indexOf(status as FlowStatus);
  return i >= 0 && i < flow.length - 1 ? flow[i + 1] : null;
}

export const isPickup = (returnId: string) => returnId === "pickup";

/** return methods where we always have a tracking number to give */
export const needsTrackingNumber = (returnId: ReturnId) => ["signedfor", "royalmail", "dhluk", "dhl"].includes(returnId);

const isDhl = (returnId: string) => returnId === "dhl" || returnId === "dhluk";

export const carrierName = (returnId: string) => (isDhl(returnId) ? "DHL" : "Royal Mail");

export function carrierTrackingUrl(returnId: string, number: string) {
  const n = encodeURIComponent(number.replace(/\s+/g, ""));
  return isDhl(returnId)
    ? `https://www.dhl.com/gb-en/home/tracking.html?tracking-id=${n}&submit=1`
    : `https://www.royalmail.com/track-your-item#/tracking-results/${n}`;
}
