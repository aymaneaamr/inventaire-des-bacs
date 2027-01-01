import "./globals.css";

export const metadata = {
  title: "Inventaire des bacs",
  description: "Gestion des points de regroupement de bacs",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
