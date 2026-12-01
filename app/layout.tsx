import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { CustomCursor } from "@/components/ui/custom-cursor";

const bricolageGrotesque = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "600", "700", "800"],
});

const jakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#F3F5FB",
  colorScheme: "light",
};

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Kareem Yasser Ebaid | UI/UX & Product Designer",
    template: "%s | Kareem Yasser Ebaid",
  },
  description:
    "UI/UX & Product Designer with 4+ years of experience and 30+ shipped digital products across SaaS, healthcare, and e-commerce. Crafting human-centered interfaces and scalable design systems.",
  keywords: [
    "Kareem Yasser Ebaid",
    "Kareem",
    "UI/UX Designer",
    "Product Designer",
    "Design Systems",
    "User Research",
    "Figma",
    "SaaS Design",
    "Remote Product Designer",
    "Cairo Egypt",
  ],
  authors: [{ name: "Kareem Yasser Ebaid" }],
  creator: "Kareem Yasser Ebaid",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Kareem Yasser Ebaid",
    title: "Kareem Yasser Ebaid | UI/UX & Product Designer",
    description:
      "Designing clear, structured digital products around real user behavior. 4+ years of UI/UX practice across the UAE, Canada, and Egypt.",
    images: [
      {
        url: "/kareem-hero-theme.png",
        width: 960,
        height: 1280,
        alt: "Kareem Yasser Ebaid — UI/UX & Product Designer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kareem Yasser Ebaid | UI/UX & Product Designer",
    description:
      "Designing intuitive digital experiences for real people. 30+ shipped products across SaaS, healthcare, and e-commerce.",
    images: ["/kareem-hero-theme.png"],
  },
  robots: {
    index: true,
    follow: true,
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
      className={`${bricolageGrotesque.variable} ${jakartaSans.variable} ${geistMono.variable} light h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground overflow-x-hidden selection:bg-[#3D5AFE] selection:text-white">
        <CustomCursor />
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
