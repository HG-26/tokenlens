
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "TokenLens – LLM Cost Optimizer",
    template: "%s | TokenLens",
  },
  description:
    "Analyze your AI workload, compare LLM pricing, and discover opportunities to reduce your API costs.",
  openGraph: {
    title: "TokenLens – LLM Cost Optimizer",
    description:
      "Optimize your LLM API spending and discover potential monthly savings.",
    siteName: "TokenLens",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "TokenLens – LLM Cost Optimizer",
    description:
      "Discover opportunities to reduce your LLM API costs with TokenLens.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
