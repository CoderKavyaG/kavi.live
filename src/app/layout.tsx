import type { Metadata } from "next";
import { Inter, Caveat, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-marker",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://kavi.live"),
  title: {
    default: "Kavya Goel (kavi) — Product Engineer",
    template: "%s · kavi",
  },
  description:
    "Kavya Goel (kavi) — product engineer building backends, local-first tools, AI workflows, essays & vlogs on an interactive engineering whiteboard.",
  keywords: [
    "Kavya Goel",
    "kavi",
    "kavi.live",
    "CoderKavyaG",
    "Product Engineer",
    "Full Stack Engineer",
    "Backend Engineer",
    "Wakeup",
    "Dakhbar",
  ],
  authors: [{ name: "Kavya Goel", url: "https://kavi.live" }],
  creator: "Kavya Goel",
  alternates: {
    canonical: "https://kavi.live",
  },
  icons: {
    icon: [
      { url: "/icon.png?v=2", sizes: "192x192", type: "image/png" },
      { url: "/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
    ],
    shortcut: "/favicon-32.png?v=2",
    apple: [{ url: "/apple-icon.png?v=2", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    url: "https://kavi.live",
    siteName: "kavi",
    title: "Kavya Goel (kavi) — Product Engineer",
    description: "Product engineer building backends, local-first tools, AI workflows, essays & vlogs.",
    images: [{ url: "/og-card.png?v=2", width: 1200, height: 630, alt: "Kavya Goel (kavi) — Product Engineer" }],
  },
  twitter: {
    card: "summary_large_image",
    creator: "@goelsahhab",
    title: "Kavya Goel (kavi) — Product Engineer",
    description: "Product engineer building backends, local-first tools, AI workflows, essays & vlogs.",
    images: ["/og-card.png?v=2"],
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
      suppressHydrationWarning
      className={`${inter.variable} ${caveat.variable} ${jetbrains.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('kavi_theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: "Kavya Goel",
              alternateName: ["kavi", "CoderKavyaG"],
              url: "https://kavi.live",
              image: "https://kavi.live/og-card.png?v=2",
              jobTitle: "Product Engineer",
              description:
                "Product Engineer building backends, local-first tools, AI workflows, essays & vlogs.",
              sameAs: [
                "https://github.com/CoderKavyaG",
                "https://www.linkedin.com/in/coderkavyag/",
                "https://x.com/goelsahhab",
                "https://www.youtube.com/@kkavikehnachahtehai",
                "https://www.instagram.com/kkavikehnachahtehai/",
              ],
            }),
          }}
        />
      </head>
      <body className="font-sans bg-[var(--bg-board)] text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
