import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "CareerPilot — AI Career Guidance",
  description: "AI-powered career guidance, skill-gap identification and learning-to-career pathways",
  keywords: ["career guidance", "AI career", "skill gap", "learning path", "job market"],
  authors: [{ name: "CareerPilot Team" }],
  openGraph: {
    title: "CareerPilot — AI Career Guidance",
    description: "Bridge the gap between where you are and where you want to be",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </head>
      <body className="font-sans antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: { background: "#1e1b4b", color: "#e0e7ff", border: "1px solid #4f46e5" },
            success: { iconTheme: { primary: "#6366f1", secondary: "#fff" } },
          }}
        />
      </body>
    </html>
  );
}
