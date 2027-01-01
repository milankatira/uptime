import { ImageResponse } from "next/og";

export const alt = "Uptime: know your website is down before they do";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The preview shown when someone shares a link to the site. */
export default function Image() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    padding: 80,
                    background: "#08090b",
                    color: "#ffffff",
                }}
            >
                <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
                    <svg
                        width="60"
                        height="60"
                        viewBox="8 8 48 48"
                        fill="none"
                        strokeWidth="8.5"
                        strokeLinecap="round"
                    >
                        <path d="M16 26V38" stroke="#ff7a5c" />
                        <path d="M32 13V51M48 26V38" stroke="#4fc79a" />
                    </svg>
                    <div style={{ fontSize: 44 }}>Uptime</div>
                </div>
                <div style={{ fontSize: 100, lineHeight: 1.05, letterSpacing: -4 }}>
                    Know it’s down before they do
                </div>
                <div style={{ fontSize: 34, color: "#a3a8b3" }}>
                    Website and cron job monitoring, with alerts
                </div>
            </div>
        ),
        size,
    );
}
