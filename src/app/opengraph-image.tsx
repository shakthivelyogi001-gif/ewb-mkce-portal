import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Engineers Without Borders (EWB) India — MKCE Chapter";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#0B0F17",
          backgroundImage:
            "radial-gradient(circle at 12% 18%, rgba(16,185,129,0.22), transparent 42%), radial-gradient(circle at 88% 82%, rgba(59,130,246,0.22), transparent 44%)",
          padding: "64px 72px",
          fontFamily: "system-ui, -apple-system, sans-serif",
          color: "#F8FAFC",
          border: "1px solid rgba(255,255,255,0.08)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              background: "linear-gradient(135deg, rgba(16,185,129,0.25), rgba(59,130,246,0.25))",
              border: "2px solid rgba(16,185,129,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 800,
              color: "#10B981",
            }}
          >
            E
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: "20px", fontWeight: 700, letterSpacing: "-0.02em" }}>
              EWB India — MKCE Chapter
            </span>
            <span style={{ fontSize: "14px", color: "#94A3B8" }}>
              AAROH Student Club • Karur, Tamil Nadu
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: "960px" }}>
          <div
            style={{
              display: "flex",
              alignSelf: "flex-start",
              padding: "6px 16px",
              borderRadius: "999px",
              backgroundColor: "rgba(16,185,129,0.12)",
              border: "1px solid rgba(16,185,129,0.35)",
              color: "#34D399",
              fontSize: "15px",
              fontWeight: 600,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              marginBottom: "22px",
            }}
          >
            Official Chapter Portal
          </div>
          <div
            style={{
              fontSize: "66px",
              fontWeight: 800,
              lineHeight: 1.06,
              letterSpacing: "-0.03em",
              display: "flex",
              flexWrap: "wrap",
            }}
          >
            <span>Engineering&nbsp;</span>
            <span style={{ color: "#10B981" }}>Sustainable&nbsp;</span>
            <span>Communities</span>
          </div>
          <p
            style={{
              fontSize: "22px",
              color: "#CBD5E1",
              lineHeight: 1.45,
              marginTop: "20px",
              maxWidth: "820px",
            }}
          >
            Events, hackathons, community drives, video archives, office bearers, and
            instant digital certificate verification at M. Kumarasamy College of
            Engineering (Autonomous).
          </p>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: "24px",
            fontSize: "16px",
            color: "#94A3B8",
          }}
        >
          <span>ewb.bearer@mkce.ac.in</span>
          <div style={{ display: "flex", gap: "18px", color: "#E2E8F0", fontWeight: 600 }}>
            <span style={{ color: "#10B981" }}>Events</span>
            <span>•</span>
            <span style={{ color: "#3B82F6" }}>Projects</span>
            <span>•</span>
            <span>Verify Certificates</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

