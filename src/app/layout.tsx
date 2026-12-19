import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow-condensed/latin-700.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
export const metadata = {
  title: "Hack Bogie | Build. Validate. On the Move.",
  description:
    "A hackathon aboard a moving train from Tumakuru to Talaguppa and back.",
  openGraph: { images: ["/station.webp"] },
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
import "./ride.css";
