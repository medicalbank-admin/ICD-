import "./globals.css";
import "./auth.css";
import "./admin/admin.css";

export const metadata = {
  title: "ICD | Investigation & Case Directorate",
  description: "Enter the case. Examine the evidence. Deliver your verdict. An immersive investigative case-solving experience.",
  applicationName: "ICD"
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}