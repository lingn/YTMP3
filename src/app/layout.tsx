import type { Metadata } from "next";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: "ytmp3 song convert | Fast YouTube to MP3 / MP4 Converter",
  description:
    "ytmp3 song convert page for fast YouTube to MP3 and MP4 conversion. Paste a URL, convert, and download with a clean user flow.",
  keywords: [
    "ytmp3 song convert",
    "youtube to mp3",
    "ytmp3 converter",
    "youtube to mp4",
    "song converter",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ytmp3 song convert | Fast YouTube Converter",
    description:
      "Use ytmp3 song convert to quickly convert YouTube links into MP3 or MP4 download options.",
    type: "website",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: "ytmp3 song convert | Fast YouTube Converter",
    description:
      "Paste a YouTube URL and use ytmp3 song convert for a clean MP3 or MP4 workflow.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
