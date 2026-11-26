import { ImageResponse } from "next/og";

export const alt = "Ògó Haute Catering — premium Nigerian and continental catering in Lagos";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#122a22",
          padding: "72px",
          color: "#f8f4ea",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 56, height: 56, border: "2px solid #ad8752" }} />
          <div style={{ fontSize: 30, letterSpacing: 8, color: "#d6b98c" }}>ÒGÓ</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84, lineHeight: 1.02, letterSpacing: -3 }}>
            Nigerian heritage.
          </div>
          <div style={{ fontSize: 84, lineHeight: 1.02, letterSpacing: -3, color: "#d6b98c" }}>
            Continental precision.
          </div>
          <div style={{ marginTop: 32, fontSize: 30, color: "#f8f4ea", opacity: 0.75 }}>
            Weddings · Corporate events · Private dining · Lagos
          </div>
        </div>

        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#d6b98c" }}>
          HAUTE CATERING
        </div>
      </div>
    ),
    size,
  );
}
