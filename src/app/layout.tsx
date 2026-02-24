import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Expand — AI Prompt Expander",
  description: "Transform short ideas into detailed, structured descriptions using AI.",
  keywords: ["AI", "prompt expander", "writing assistant", "OpenAI"],
  openGraph: {
    title: "Expand — AI Prompt Expander",
    description: "Transform short ideas into detailed, structured descriptions using AI.",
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
      <body>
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
              boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
            },
            success: {
              iconTheme: {
                primary: "#6d5c42",
                secondary: "#fff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
