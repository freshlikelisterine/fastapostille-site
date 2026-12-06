import { notFound } from "next/navigation";

// any unknown path under /ro or /en lands here, so it gets the site's own 404 inside the layout
export default function CatchAll() {
  notFound();
}
