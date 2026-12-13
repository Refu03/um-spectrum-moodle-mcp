import type { Metadata } from "next";
import { AppShell } from "@/components/AppShell";
import { StudyProvider } from "@/components/StudyContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moodle Study Workspace",
  description: "Local-first, anti-slop university study workspace integrated with Moodle LMS.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <StudyProvider>
          <AppShell>{children}</AppShell>
        </StudyProvider>
      </body>
    </html>
  );
}
