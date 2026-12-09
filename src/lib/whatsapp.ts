import { contact } from "@/data/settings";

export function whatsappHref(text: string) {
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** tel: link for the business phone number */
export function telHref() {
  return `tel:${contact.phoneDisplay.replace(/[^\d+]/g, "")}`;
}
