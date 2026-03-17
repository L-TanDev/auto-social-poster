import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Auto Social Poster | Multi-Platform Distribution",
  description: "Post to multiple social media channels simultaneously using Postiz and Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
