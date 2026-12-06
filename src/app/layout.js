import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/features/auth/context/auth-context";

// NEXT.JS vs REACT:
// React provides the component and UI-rendering library.
// Next.js builds on React and provides App Router, shared layouts,
// server rendering, metadata and other framework features.
//
// This file is the root layout: Next.js uses it to wrap all app pages.
// New routes can share this layout without duplicating the HTML structure.

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "FeePing | Fee Management",
    template: "%s | FeePing",
  },
  description:
    "Manage students, track coaching fees, generate receipts and simplify fee collection with FeePing.",
    icons: {
    icon: "/logo_ping.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
