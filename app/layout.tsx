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
  description: "Upcoming Wynncraft world events with live countdowns",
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
          <div className="mx-auto max-w-7xl space-y-2 px-4 py-6 text-base text-muted">
            <ul className="flex flex-wrap gap-x-8 gap-y-1">
              <li>
                Created by{" "}
                <a
                  href="https://github.com/cheamnorakpanha"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-accent underline underline-offset-4 hover:text-foreground"
                >
                  Cheam Norakpanha
                </a>
              </li>
              <li>Based on the Wynncraft Minecraft server</li>
              <li>Built on Minecraft</li>
              <li>Powered by Vercel</li>
            </ul>
            <p>
              This is an unofficial fan site, not affiliated with Wynncraft or
              Mojang.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
