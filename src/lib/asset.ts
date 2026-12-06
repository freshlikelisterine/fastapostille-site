// files from /public need the base path when the site is served from a subfolder
export const asset = (path: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${path}`;
