import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { ThemeScript } from "@/components/theme-script";
import "./globals.css";

const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Campus Connect", template: "%s · Campus Connect" },
  description: "The community platform for CS Department students — clubs, discussions, announcements and events in one place.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b12" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" suppressHydrationWarning className={`${body.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full font-sans">
        {/* Shared gradient for the custom icon accents (see components/ui/custom-icons.tsx). */}
        <svg aria-hidden width="0" height="0" className="absolute">
          <defs>
            <linearGradient id="cc-icon-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#6a4dff" />
              <stop offset="1" stopColor="#2f86ff" />
            </linearGradient>
          </defs>
        </svg>
        <ThemeScript />
        {children}
        <Toaster
          position="bottom-center"
          offset={88}
          mobileOffset={88}
          toastOptions={{
            className: "!rounded-2xl !border-[var(--glass-rim)] !bg-glass-strong !text-ink !backdrop-blur-2xl !font-sans !text-[13.5px] !font-semibold",
          }}
        />
      </body>
    </html>
  );
}
