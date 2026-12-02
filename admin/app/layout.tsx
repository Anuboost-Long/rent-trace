import Config from "@/components/layout/config";
import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";

// Google Sans, the same typeface as the mobile app (SIL Open Font License, see app/fonts/OFL.txt),
// cut down to the Latin characters the app uses.
const googleSans = localFont({
  variable: "--font-google-sans",
  display: "swap",
  adjustFontFallback: "Arial",
  src: [
    { path: "./fonts/GoogleSans-400Regular.woff2", weight: "400" },
    { path: "./fonts/GoogleSans-500Medium.woff2", weight: "500" },
    { path: "./fonts/GoogleSans-600SemiBold.woff2", weight: "600" },
    { path: "./fonts/GoogleSans-700Bold.woff2", weight: "700" },
  ],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "RentTrace",
  description: "Rent records for tenants and landlords",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${googleSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Config>{children}</Config>
      </body>
    </html>
  );
}
