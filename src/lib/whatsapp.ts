import { contact } from "@/data/settings";

export function whatsappHref(text: string) {
  return `https://wa.me/${contact.whatsapp}?text=${encodeURIComponent(text)}`;
}
