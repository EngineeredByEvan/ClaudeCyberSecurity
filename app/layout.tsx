import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/nav/TopNav";

export const metadata: Metadata = {
  title: "CyberPath // Cyber Operations Training",
  description:
    "Self-paced cyber security learning platform — defensive operations focus, hands-on terminal labs, curated resources.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <TopNav />
        <main className="pt-14">{children}</main>
      </body>
    </html>
  );
}
