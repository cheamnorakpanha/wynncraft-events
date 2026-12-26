import type { Metadata } from "next";
import { Alegreya_Sans, Grenze_Gotisch } from "next/font/google";
import "./globals.css";

const alegreyaSans = Alegreya_Sans({
  variable: "--font-alegreya-sans",
  weight: ["400", "700", "800"],
  subsets: ["latin"],
});

const grenzeGotisch = Grenze_Gotisch({
  variable: "--font-grenze-gotisch",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wynncraft Events",
  description: 
    "Upcoming Wynncraft world events and the current guild season, with live countdowns",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${alegreyaSans.variable} ${grenzeGotisch.variable}`}
    >
      <body className="flex min-h-dvh flex-col font-body text-lg">
        {children}
        <footer className="mt-auto border-t border-line">
          <p className="mx-auto max-w-6xl px-4 py-6 text-base text-muted">
            This is an unofficial fan site, not affiliated with Wynncraft or
            Mojang.
          </p>
        </footer>
      </body>
    </html>
  );
}
