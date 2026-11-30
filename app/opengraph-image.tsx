import { ImageResponse } from "next/og";
import { getAccounts, totalBonus, monthYear } from "@/lib/sp";

export const alt = "Premie za założenie konta - ranking Premki.pl";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const revalidate = 3600;

export default async function Image() {
  const list = await getAccounts();
  const total = totalBonus(list);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#1f2bd8", color: "#fff", padding: 72 }}>
        <div style={{ fontSize: 40, fontWeight: 800 }}>premki.pl</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1 }}>Premie za założenie konta</div>
          <div style={{ fontSize: 34, marginTop: 20, color: "#d9dcff" }}>{`Ranking promocji bankowych - ${monthYear()}`}</div>
        </div>
        <div style={{ display: "flex", alignSelf: "flex-start", background: "#ffd43b", color: "#15192b", borderRadius: 28, padding: "18px 32px", fontSize: 54, fontWeight: 800 }}>
          {`nawet ${total.toLocaleString("pl-PL")} zł`}
        </div>
      </div>
    ),
    size,
  );
}
