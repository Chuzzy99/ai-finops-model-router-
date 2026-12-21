import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI FinOps & Model Routing Dashboard",
  description:
    "Interactive LLM cost-latency router playground, 30-prompt benchmark, and PM budget & SLA governance panel.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#090d16] text-slate-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-100">
        {children}
      </body>
    </html>
  );
}
