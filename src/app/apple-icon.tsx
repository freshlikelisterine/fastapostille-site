import { ImageResponse } from "next/og";

// home-screen icon for iPhones (they ignore svg icons): the placeholder seal on white
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export const dynamic = "force-static";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff" }}>
        <svg width="132" height="132" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="14.6" fill="none" stroke="#2b45c4" strokeWidth="1.3" />
          <circle cx="16" cy="16" r="11.6" fill="#2b45c4" />
          <path d="M11.4 21.2L16 10.4l4.6 10.8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="17.6" r="1.5" fill="#fff" />
        </svg>
      </div>
    ),
    size,
  );
}
