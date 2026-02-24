import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { ThemeProvider } from "../app/components/ThemeProvider";
import { Playfair_Display, DM_Sans } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-display",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Expando — AI Prompt Expander",
  description:
    "Transform short ideas into rich, detailed descriptions using AI. Fast, free, beautiful.",
  metadataBase: new URL("https://expando.vercel.app"),
  openGraph: {
    title: "Expando — AI Prompt Expander",
    description: "Turn any short idea into a detailed, structured explanation.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${playfair.variable} ${dmSans.variable}`}>
        <ThemeProvider>
          {children}
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--bg-card)",
                color: "var(--text-primary)",
                border: "1px solid var(--border)",
                borderRadius: "12px",
                fontFamily: "var(--font-body)",
                fontSize: "0.875rem",
                padding: "12px 16px",
                boxShadow:
                  "0 8px 30px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)",
              },
              success: {
                iconTheme: { primary: "var(--success)", secondary: "#fff" },
              },
              error: {
                iconTheme: { primary: "#e05252", secondary: "#fff" },
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
