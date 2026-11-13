import type { Metadata } from "next";
import "@/styles/globals.css";
import { AuthProvider } from "@/lib/auth-context";

export const metadata: Metadata = {
  title: "OmniAI Product Management | Neomorphic Intelligence",
  description: "AI-Powered Product Management Platform with NLP sentiment, ML forecasting, and Jira/Trello sync.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-[#F0F4F8] text-slate-dark antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
