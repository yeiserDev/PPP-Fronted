import type { Metadata } from "next";
import "./globals.css";
import PageTransitionLoader from "@/components/common/PageTransitionLoader";

export const metadata: Metadata = {
  title: "PPP Frontend",
  description: "Created with Next.js and Express",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/5.15.3/css/all.min.css"
        />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <PageTransitionLoader />
        {children}
      </body>
    </html>
  );
}
