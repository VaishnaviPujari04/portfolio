import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  alternates: {
    types: { "application/rss+xml": [{ url: "/rss.xml", title: "Vaishnavi Pujari · Blog" }] },
  },
  title: "Vaishnavi Pujari · Software Developer",
  description:
    "Software developer in Pune building REST APIs, full-stack apps and LLM features with TypeScript, Node.js, React and Python. Available for freelance projects.",
  keywords: [
    "Vaishnavi Pujari",
    "Software Developer",
    "Full Stack Developer",
    "Node.js",
    "React",
    "TypeScript",
    "Pune",
    "Freelance Developer",
    "Freelance Web Developer Pune",
  ],
  authors: [{ name: "Vaishnavi Pujari" }],
  openGraph: {
    title: "Vaishnavi Pujari · Software Developer",
    description:
      "REST APIs, full-stack apps and LLM features with TypeScript, Node.js, React and Python.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} ${jetbrains.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Lets CSS hide scroll-reveal targets only when JS will reveal them. */}
        <script
          dangerouslySetInnerHTML={{
            __html: "document.documentElement.classList.add('js')",
          }}
        />
      </head>
      <body className="min-h-full">
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
