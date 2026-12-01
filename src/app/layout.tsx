import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClipShare — Social Media Link Sharing",
  description:
    "Discover and share curated social media videos with friends via WhatsApp, Telegram, or direct link.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-white text-zinc-950 font-sans">
        {children}
      </body>
    </html>
  );
}
