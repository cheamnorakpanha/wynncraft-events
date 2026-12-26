import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wynncraft Events",
  description: "Upcoming Wynncraft world events with live countdowns",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
