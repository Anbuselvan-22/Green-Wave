import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QGreenWave AI — Smart City Digital Twin",
  description:
    "Hybrid AI + Quantum Traffic Flow Optimization. Real-time smart city digital twin with Green Wave synchronization.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
