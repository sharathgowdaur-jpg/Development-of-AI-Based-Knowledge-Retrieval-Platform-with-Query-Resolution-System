import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "../styles/globals.css";
import { PageTransitionWrapper } from "@/components/layout/page-transition";
import { NeonCursor } from "@/components/ui/neon-cursor";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Info Query Master — AI Knowledge Workspace",
  description:
    "Upload documents and ask questions with clear, accurate answers backed by verified source citations.",
  keywords: [
    "Info Query Master",
    "Documents",
    "Knowledge Base",
    "AI RAG",
    "Search",
    "Q&A",
  ],
  authors: [{ name: "Info Query Master" }],
  openGraph: {
    title: "Info Query Master — AI Knowledge Workspace",
    description:
      "Upload documents and ask questions with clear, accurate answers backed by verified source citations.",
    siteName: "Info Query Master",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Info Query Master — AI Knowledge Workspace",
    description:
      "Upload documents and ask questions with clear, accurate answers backed by verified source citations.",
  },
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={inter.variable}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans bg-background text-foreground antialiased">
        <NeonCursor />
        <PageTransitionWrapper>{children}</PageTransitionWrapper>
      </body>
    </html>
  );
}
