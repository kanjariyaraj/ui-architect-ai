import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "UI Architect AI",
  description: "From idea to world-class design stack in seconds.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} flex min-h-screen bg-background text-foreground`}>
        <Sidebar />
        <main className="flex-1 flex flex-col h-screen overflow-y-auto">
          <div className="flex-1 w-full max-w-6xl mx-auto p-8">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
