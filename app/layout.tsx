import type { Metadata } from "next";
import { Rethink_Sans } from "next/font/google";
import "./globals.css";

const rethinkSans = Rethink_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-rethink",
});

export const metadata: Metadata = {
  title: "Rekrutmen Kodein – Bergabung Bersama Kami",
  description:
    "Daftarkan diri Anda dan jadilah bagian dari tim Kodein — institusi teknologi pendidikan terdepan yang mendorong inovasi dan kreativitas.",
  openGraph: {
    title: "Rekrutmen Kodein",
    description: "Bergabunglah bersama tim Kodein yang inovatif dan kreatif.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={rethinkSans.variable}>
      <body className="min-h-screen flex flex-col">{children}</body>
    </html>
  );
}
