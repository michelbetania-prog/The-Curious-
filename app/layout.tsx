import "@fontsource-variable/nunito-sans";
import "@fontsource-variable/baloo-2";
import "./style.css";
export const metadata = {
  title: "The Curious · Aprende. Aplica. Crece.",
  manifest: "/manifest.webmanifest",
  icons: "/icon.png",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
